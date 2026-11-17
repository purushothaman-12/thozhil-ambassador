export interface SmsOptions {
  phoneNumber: string;
  message: string;
  templateId?: string;
}

export interface SendSmsResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface ISmsProvider {
  sendSms(options: SmsOptions): Promise<SendSmsResponse>;
  sendOtp(phoneNumber: string, otp: string): Promise<SendSmsResponse>;
  sendOtpSms(phoneNumber: string, otp: string): Promise<SendSmsResponse>;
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

    // Environment-aware fallback: log to console in dev or when API key is unset
    if (!this.apiKey) {
      console.log(`[Dev SmsProvider] SMS to ${phoneNumber}: "${message}"`);
      return {
        success: true,
        messageId: `mock_sms_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      };
    }

    try {
      const endpoint = this.apiUrl || 'https://www.fast2sms.com/dev/bulkV2';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'v3',
          sender_id: 'THZHIL',
          message,
          numbers: phoneNumber.replace(/\D/g, ''),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown HTTP error');
        console.error(`[SmsProvider] HTTP error (${response.status}):`, errorText);
        return {
          success: false,
          error: `HTTP ${response.status}: ${errorText}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as { request_id?: string; messageId?: string };
      return {
        success: true,
        messageId: data.request_id || data.messageId || `sms_${Date.now()}`,
      };
    } catch (err: any) {
      console.error('[SmsProvider] Error sending SMS:', err);
      return {
        success: false,
        error: err?.message || 'Failed to send SMS due to an internal error',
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
