import { Resend } from 'resend';
import { ConfigService } from '@platform/config/config.service';
import { LoggerService } from '@platform/logger/logger.service';

export class EmailService {
  private static instance: EmailService | null = null;
  private resend: Resend | null = null;

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {
    if (this.config.resendApiKey) {
      this.resend = new Resend(this.config.resendApiKey);
    } else {
      this.logger.warn('RESEND_API_KEY is not set. Email sending will be disabled.');
    }
  }

  static getInstance(config: ConfigService, logger: LoggerService): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService(config, logger);
    }
    return EmailService.instance;
  }

  async sendEmail(to: string, subject: string, html: string) {
    if (!this.resend) {
      this.logger.debug('Skipping email send (no API key)', { to, subject });
      return;
    }

    try {
      await this.resend.emails.send({
        from: 'TaskFlow <onboarding@resend.dev>',
        to,
        subject,
        html,
      });
      this.logger.info('Email sent successfully', { to });
    } catch (error) {
      this.logger.error('Failed to send email', error, { to });
    }
  }
}
