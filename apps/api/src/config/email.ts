import nodemailer, { Transporter } from 'nodemailer';
import { logger } from './logger';

// Email configuration
const emailConfig = {
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
};

// Create reusable transporter object
let transporter: Transporter | null = null;

const createTransporter = (): Transporter => {
  if (!transporter) {
    transporter = nodemailer.createTransport(emailConfig);
    logger.info('Email transporter created', {
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
    });
  }
  return transporter!; // Non-null assertion since we just created it
};

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export class EmailService {
  private transporter: Transporter;
  private fromAddress: string;

  constructor() {
    this.transporter = createTransporter();
    this.fromAddress = process.env.FROM_EMAIL || 'noreply@event-platform.com';
  }

  /**
   * Send an email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: options.from || this.fromAddress,
        to: options.to,
        subject: options.subject,
        html: options.html,
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info('Email sent successfully', {
        to: options.to,
        subject: options.subject,
        messageId: result.messageId,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send email', {
        to: options.to,
        subject: options.subject,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Send magic link email
   */
  async sendMagicLinkEmail(email: string, token: string): Promise<boolean> {
    const magicLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${token}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Link de Acesso - Event Platform</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: #4F46E5;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 5px 5px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 5px 5px;
          }
          .button {
            display: inline-block;
            background: #4F46E5;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            font-weight: bold;
          }
          .footer {
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🎫 Event Platform</h1>
        </div>
        <div class="content">
          <h2>Acesso sem senha</h2>
          <p>Olá!</p>
          <p>Você solicitou um link de acesso para sua conta. Clique no botão abaixo para fazer login:</p>
          
          <div style="text-align: center;">
            <a href="${magicLink}" class="button">Acessar minha conta</a>
          </div>
          
          <p><strong>⏰ Este link expira em 15 minutos</strong></p>
          
          <p>Se você não conseguir clicar no botão, copie e cole este link no seu navegador:</p>
          <p style="background: #eee; padding: 10px; border-radius: 3px; word-break: break-all;">
            ${magicLink}
          </p>
          
          <p>Se você não solicitou este link, pode ignorar este email com segurança.</p>
        </div>
        <div class="footer">
          <p>Este é um email automático, não responda.</p>
          <p>Event Platform - Plataforma cristã de eventos</p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: '🔑 Seu link de acesso - Event Platform',
      html: htmlContent,
    });
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info('Email service connection verified');
      return true;
    } catch (error) {
      logger.error('Email service connection failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }
}

export const emailService = new EmailService();