import fs from 'fs/promises';
import path from 'path';
import { TicketEmail, Event, User, Enrollment } from '@event-platform/shared-types';

interface TemplateData {
  participantName: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  eventDescription?: string;
  enrollmentId: string;
  enrollmentDate: string;
  qrCodeDataURL: string;
}

export class TemplateService {
  private static async loadTemplate(templateName: string): Promise<string> {
    try {
      const templatePath = path.join(__dirname, '../templates', templateName);
      return await fs.readFile(templatePath, 'utf8');
    } catch (error) {
      console.error(`Failed to load template ${templateName}:`, error);
      throw new Error(`Template ${templateName} not found`);
    }
  }

  private static renderTemplate(template: string, data: TemplateData): string {
    let rendered = template;
    
    // Simple template engine - replace {{variable}} with data
    Object.entries(data).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      rendered = rendered.replace(regex, String(value || ''));
    });

    // Handle conditional blocks {{#variable}} content {{/variable}}
    rendered = rendered.replace(/{{#(\w+)}}(.*?){{\/\1}}/gs, (_match, key, content) => {
      return data[key as keyof TemplateData] ? content : '';
    });

    return rendered;
  }

  static async generateTicketEmail(
    event: Event,
    user: User,
    enrollment: Enrollment,
    qrCodeDataURL: string
  ): Promise<TicketEmail> {
    const template = await this.loadTemplate('ticket-email.html');
    
    const templateData: TemplateData = {
      participantName: user.name,
      eventName: event.name,
      eventDate: new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'full',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo'
      }).format(event.date),
      eventLocation: event.location,
      eventDescription: event.description,
      enrollmentId: enrollment.id,
      enrollmentDate: new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo'
      }).format(enrollment.createdAt),
      qrCodeDataURL
    };

    const htmlContent = this.renderTemplate(template, templateData);
    
    return {
      to: user.email,
      subject: `🎫 Seu ingresso para ${event.name}`,
      htmlContent,
      enrollmentId: enrollment.id,
      eventName: event.name
    };
  }
}