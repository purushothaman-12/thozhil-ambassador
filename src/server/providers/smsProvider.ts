export interface SmsOptions {
  phoneNumber: string;
  message?: string;
  otp?: string;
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
  private getAuthKey(): string | undefined {
    return process.env.MSG91_AUTH_KEY;
  }

  private getTemplateId(): string | undefined {
    return process.env.MSG91_TEMPLATE_ID;
  }

  /**
   * Dispatch a 6-digit OTP via MSG91 API v5
   * Endpoint: https://control.msg91.com/api/v5/otp
   */
  async sendOtpSms(phoneNumber: string, otp: string): Promise<SendSmsResponse> {
    const authKey = this.getAuthKey();
    if (!authKey || !authKey.trim()) {
      return {
        success: false,
        error: 'SMS authentication is currently unavailable. Please sign in using your university or official email address.',
      };
    }

    const templateId = this.getTemplateId();
    if (!templateId || !templateId.trim()) {
      return {
        success: false,
        error: 'SMS OTP template is not configured. Please sign in using your university or official email address.',
      };
    }

    // Clean phone number: remove non-digits. Ensure international country code 91 for Indian 10-digit mobile numbers.
    const cleaned = phoneNumber.replace(/\D/g, '');
    const mobile = cleaned.length === 10 ? `91${cleaned}` : cleaned;

    try {
      const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(templateId.trim())}&mobile=${encodeURIComponent(mobile)}&otp=${encodeURIComponent(otp)}&otp_expiry=5`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          authkey: authKey.trim(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
        signal: AbortSignal.timeout(8000),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        type?: string;
        request_id?: string;
      };

      if (!response.ok || data.type === 'error') {
        const errorMsg =
          data.message || `MSG91 returned HTTP ${response.status}. Please sign in with Email.`;
        console.error('[SmsProvider] MSG91 delivery error:', errorMsg);
        return {
          success: false,
          error: errorMsg,
        };
      }

      return {
        success: true,
        messageId: data.request_id || `msg91_${Date.now()}`,
      };
    } catch (err: any) {
      console.error('[SmsProvider] Network error sending MSG91 OTP:', err?.message || err);
      return {
        success: false,
        error: 'Unable to deliver SMS verification code. Please sign in using your email address.',
      };
    }
  }

  async sendOtp(phoneNumber: string, otp: string): Promise<SendSmsResponse> {
    return this.sendOtpSms(phoneNumber, otp);
  }

  async sendSms(options: SmsOptions): Promise<SendSmsResponse> {
    if (options.otp) {
      return this.sendOtpSms(options.phoneNumber, options.otp);
    }
    const authKey = this.getAuthKey();
    if (!authKey || !authKey.trim()) {
      return {
        success: false,
        error: 'SMS authentication is currently unavailable. Please sign in using your university or official email address.',
      };
    }
    return {
      success: false,
      error: 'Direct SMS is not configured. Please use OTP verification or sign in with Email.',
    };
  }
}

export const smsProvider = new SmsProvider();
