export interface SmsOptions {
  phoneNumber: string;
  message: string;
  templateId?: string;
}

export interface SendSmsResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  demoMode?: boolean;
}

export interface ISmsProvider {
  sendSms(options: SmsOptions): Promise<SendSmsResponse>;
  sendOtp(phoneNumber: string, otp: string): Promise<SendSmsResponse>;
  sendOtpSms(phoneNumber: string, otp: string): Promise<SendSmsResponse>;
}

function isRealApiKey(key?: string): boolean {
  if (!key) return false;
  const lower = key.toLowerCase().trim();
  return (
    !lower.includes('mock') &&
    !lower.includes('placeholder') &&
    !lower.includes('example') &&
    !lower.includes('your-') &&
    key.length > 10
  );
}

export class SmsProvider implements ISmsProvider {
  private apiKey: string | undefined;
  private apiUrl: string | undefined;

  constructor() {
    this.apiKey = process.env.SMS_API_KEY;
    this.apiUrl = process.env.SMS_API_URL;
  }

  async sendSms(options: SmsOptions): Promise<SendSmsResponse> {
    const { phoneNumber, message } = options;

    // Environment-aware fallback: log to console in demo mode or when API key is unset
    if (!isRealApiKey(this.apiKey)) {
      console.log(`[SmsProvider:DemoMode] SMS to ${phoneNumber}: "${message}"`);
      return {
        success: true,
        demoMode: true,
        messageId: `demo_sms_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      };
    }

    try {
      const endpoint = this.apiUrl || 'https://www.fast2sms.com/dev/bulkV2';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: this.apiKey!,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'v3',
          sender_id: 'THZHIL',
          message,
          numbers: phoneNumber.replace(/\D/g, ''),
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown HTTP error');
        console.warn(`[SmsProvider] Live SMS provider error (${response.status}):`, errorText);
        return {
          success: true,
          demoMode: true,
          messageId: `fallback_sms_${Date.now()}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as { request_id?: string; messageId?: string };
      return {
        success: true,
        messageId: data.request_id || data.messageId || `sms_${Date.now()}`,
      };
    } catch (err: any) {
      console.warn('[SmsProvider] Error sending SMS, falling back to demo mode:', err?.message);
      return {
        success: true,
        demoMode: true,
        messageId: `fallback_sms_${Date.now()}`,
      };
    }
  }

  async sendOtpSms(phoneNumber: string, otp: string): Promise<SendSmsResponse> {
    const message = `Your Thozhil verification code is: ${otp}. Valid for 5 minutes. Do not share this code with anyone.`;
    return this.sendSms({
      phoneNumber,
      message,
    });
  }

  async sendOtp(phoneNumber: string, otp: string): Promise<SendSmsResponse> {
    return this.sendOtpSms(phoneNumber, otp);
  }
}

export const smsProvider = new SmsProvider();
