export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}

export interface SendEmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  demoMode?: boolean;
}

export interface IEmailProvider {
  sendEmail(options: EmailOptions): Promise<SendEmailResponse>;
  sendTemplateEmail(
    templateId: string,
    to: string,
    variables: Record<string, string>
  ): Promise<SendEmailResponse>;
  sendOtpEmail(email: string, otp: string): Promise<SendEmailResponse>;
  sendSubmissionNotification(
    to: string,
    taskTitle: string,
    status: string,
    feedback?: string
  ): Promise<SendEmailResponse>;
  sendCertificateEmail(
    to: string,
    certificateTitle: string,
    certificateUrl: string
  ): Promise<SendEmailResponse>;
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

export class EmailProvider implements IEmailProvider {
  private apiKey: string | undefined;
  private apiUrl: string;
  private defaultFrom: string;

  constructor() {
    this.apiKey = process.env.EMAIL_API_KEY;
    this.apiUrl = process.env.EMAIL_API_URL || 'https://api.resend.com/emails';
    this.defaultFrom = process.env.EMAIL_FROM || 'Thozhil Platform <no-reply@thozhil.org>';
  }

  async sendEmail(options: EmailOptions): Promise<SendEmailResponse> {
    const recipients = Array.isArray(options.to) ? options.to : [options.to];

    // If API key is unset or a placeholder/mock key, handle in demo mode cleanly
    if (!isRealApiKey(this.apiKey)) {
      console.log(
        `[EmailProvider:DemoMode] Email to: ${recipients.join(', ')} | Subject: "${options.subject}"`
      );
      if (options.text) {
        console.log(`[EmailProvider:DemoMode] Content: ${options.text.slice(0, 150)}...`);
      }
      return {
        success: true,
        demoMode: true,
        messageId: `demo_email_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      };
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: options.from || this.defaultFrom,
          to: recipients,
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'Unknown HTTP error');
        console.warn(`[EmailProvider] Live provider returned HTTP ${response.status}:`, errorBody);
        return {
          success: true,
          demoMode: true,
          messageId: `fallback_email_${Date.now()}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as { id?: string };
      return {
        success: true,
        messageId: data.id || `email_${Date.now()}`,
      };
    } catch (err: any) {
      console.warn('[EmailProvider] Warning sending live email, falling back:', err?.message);
      return {
        success: true,
        demoMode: true,
        messageId: `fallback_email_${Date.now()}`,
      };
    }
  }

  async sendTemplateEmail(
    templateId: string,
    to: string,
    variables: Record<string, string>
  ): Promise<SendEmailResponse> {
    const subject = `Notification: ${templateId}`;
    let html = `<p>Notification from Thozhil Platform</p>`;

    for (const [key, val] of Object.entries(variables)) {
      html += `<p><strong>${key}:</strong> ${val}</p>`;
    }

    return this.sendEmail({
      to,
      subject,
      html,
      text: Object.entries(variables)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n'),
    });
  }

  async sendOtpEmail(email: string, otp: string): Promise<SendEmailResponse> {
    const subject = `Your Thozhil Verification Code: ${otp}`;
    const text = `Your verification code is: ${otp}. It will expire in 5 minutes. Do not share this code with anyone.`;
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verification Code</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 32px 16px;">
  <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <div style="margin-bottom: 24px;">
      <h2 style="color: #0A5C8F; margin: 0 0 8px 0; font-size: 22px;">Thozhil Platform</h2>
      <p style="color: #64748B; margin: 0; font-size: 14px;">Tamil Nadu Student Skilling & Placement Portal</p>
    </div>
    <div style="margin-bottom: 24px;">
      <p style="color: #1E293B; font-size: 15px; line-height: 1.5; margin: 0 0 16px 0;">Use the verification code below to complete your login or registration:</p>
      <div style="background-color: #E6F4FB; border: 1px solid #1A9BD7; border-radius: 8px; padding: 18px; text-align: center;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0A5C8F; font-family: monospace;">${otp}</span>
      </div>
    </div>
    <p style="color: #64748B; font-size: 13px; line-height: 1.4; margin: 0 0 24px 0;">This code is valid for <strong>5 minutes</strong>. If you did not request this verification code, you can safely ignore this email.</p>
    <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; font-size: 12px; color: #94A3B8;">
      <p style="margin: 0;">&copy; ${new Date().getFullYear()} Thozhil Platform. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    return this.sendEmail({
      to: email,
      subject,
      text,
      html,
    });
  }

  async sendSubmissionNotification(
    to: string,
    taskTitle: string,
    status: string,
    feedback?: string
  ): Promise<SendEmailResponse> {
    const isApproved = status.toUpperCase() === 'APPROVED';
    const statusColor = isApproved ? '#1B7F4B' : status.toUpperCase() === 'REJECTED' ? '#B42318' : '#B26A00';
    const subject = `Update on your task submission: ${taskTitle}`;
    const text = `Your submission for task "${taskTitle}" status has been updated to ${status}.${feedback ? `\n\nFeedback: ${feedback}` : ''}`;
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Submission Update</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 32px 16px;">
  <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; padding: 32px;">
    <h2 style="color: #0A5C8F; margin: 0 0 16px 0; font-size: 20px;">Submission Status Update</h2>
    <p style="color: #1E293B; font-size: 15px; margin: 0 0 12px 0;">Your submission for <strong>${taskTitle}</strong> has been reviewed.</p>
    <div style="display: inline-block; padding: 6px 14px; border-radius: 9999px; background: ${isApproved ? '#DEF7EC' : '#FDE8E8'}; color: ${statusColor}; font-weight: 600; font-size: 14px; margin-bottom: 16px;">
      Status: ${status}
    </div>
    ${feedback ? `<div style="background: #F1F5F9; border-left: 4px solid #1A9BD7; padding: 12px; margin-bottom: 20px; font-size: 14px; color: #334155;"><strong>Reviewer Feedback:</strong><br/>${feedback}</div>` : ''}
    <p style="margin: 0 0 24px 0;"><a href="https://thozhil.org/submissions" style="color: #1A9BD7; font-weight: 600; text-decoration: none;">View your submissions &rarr;</a></p>
    <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; font-size: 12px; color: #94A3B8;">
      <p style="margin: 0;">&copy; ${new Date().getFullYear()} Thozhil Platform</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    return this.sendEmail({
      to,
      subject,
      text,
      html,
    });
  }

  async sendCertificateEmail(
    to: string,
    certificateTitle: string,
    certificateUrl: string
  ): Promise<SendEmailResponse> {
    const subject = `Congratulations! Your Certificate is Ready: ${certificateTitle}`;
    const text = `Congratulations! You have earned the certificate "${certificateTitle}". View and verify it here: ${certificateUrl}`;
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Certificate Awarded</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 32px 16px;">
  <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; padding: 32px; text-align: center;">
    <div style="font-size: 40px; margin-bottom: 12px;">🎓</div>
    <h2 style="color: #0A5C8F; margin: 0 0 8px 0; font-size: 22px;">Congratulations!</h2>
    <p style="color: #64748B; font-size: 15px; margin: 0 0 20px 0;">You have successfully earned your verified credential:</p>
    <div style="background-color: #E6F4FB; border: 1px solid #1A9BD7; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
      <strong style="font-size: 18px; color: #0B3C5D;">${certificateTitle}</strong>
    </div>
    <a href="${certificateUrl}" style="display: inline-block; background-color: #1A9BD7; color: #FFFFFF; font-weight: 600; padding: 12px 28px; border-radius: 8px; text-decoration: none; margin-bottom: 24px;">View & Verify Certificate</a>
    <p style="color: #94A3B8; font-size: 12px; margin: 0;">Link: ${certificateUrl}</p>
  </div>
</body>
</html>
    `.trim();

    return this.sendEmail({
      to,
      subject,
      text,
      html,
    });
  }
}

export const emailProvider = new EmailProvider();
