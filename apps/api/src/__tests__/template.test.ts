import { TemplateService } from '../services/template';
import { Event, User, Enrollment } from '@event-platform/shared-types';
import fs from 'fs/promises';
import path from 'path';

// Mock fs/promises
jest.mock('fs/promises');
const mockFs = fs as jest.Mocked<typeof fs>;

describe('TemplateService', () => {
  const mockEvent: Event = {
    id: 'event-123',
    name: 'Evento de Teste',
    date: new Date('2025-12-25T19:00:00Z'),
    location: 'Igreja Central, São Paulo - SP',
    description: 'Um evento incrível para toda a família',
    organizerId: 'organizer-123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockUser: User = {
    id: 'user-456',
    name: 'João Silva',
    email: 'joao@test.com',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockEnrollment: Enrollment = {
    id: 'enrollment-789',
    eventId: 'event-123',
    userId: 'user-456',
    status: 'confirmed',
    createdAt: new Date('2025-09-04T10:00:00Z'),
    updatedAt: new Date('2025-09-04T10:00:00Z')
  };

  const mockQRCodeDataURL = 'data:image/png;base64,mock-qr-code';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateTicketEmail', () => {
    it('deve gerar e-mail de ticket com template renderizado', async () => {
      const mockTemplate = `
        <html>
          <body>
            <h1>{{eventName}}</h1>
            <p>{{participantName}}</p>
            <p>{{eventDate}}</p>
            <p>{{eventLocation}}</p>
            {{#eventDescription}}
            <p>{{eventDescription}}</p>
            {{/eventDescription}}
            <img src="{{qrCodeDataURL}}" alt="QR Code">
            <p>{{enrollmentId}}</p>
            <p>{{enrollmentDate}}</p>
          </body>
        </html>
      `;

      mockFs.readFile.mockResolvedValue(mockTemplate);

      const result = await TemplateService.generateTicketEmail(
        mockEvent,
        mockUser,
        mockEnrollment,
        mockQRCodeDataURL
      );

      expect(result.to).toBe(mockUser.email);
      expect(result.subject).toBe(`🎫 Seu ingresso para ${mockEvent.name}`);
      expect(result.enrollmentId).toBe(mockEnrollment.id);
      expect(result.eventName).toBe(mockEvent.name);

      // Verificar se o template foi renderizado corretamente
      expect(result.htmlContent).toContain('Evento de Teste');
      expect(result.htmlContent).toContain('João Silva');
      expect(result.htmlContent).toContain('Igreja Central, São Paulo - SP');
      expect(result.htmlContent).toContain('Um evento incrível para toda a família');
      expect(result.htmlContent).toContain(mockQRCodeDataURL);
      expect(result.htmlContent).toContain('enrollment-789');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(__dirname, '../templates', 'ticket-email.html'),
        'utf8'
      );
    });

    it('deve lançar erro quando template não é encontrado', async () => {
      mockFs.readFile.mockRejectedValue(new Error('ENOENT: file not found'));

      await expect(
        TemplateService.generateTicketEmail(
          mockEvent,
          mockUser,
          mockEnrollment,
          mockQRCodeDataURL
        )
      ).rejects.toThrow('Template ticket-email.html not found');
    });

    it('deve renderizar corretamente sem descrição do evento', async () => {
      const eventWithoutDescription = { ...mockEvent, description: '' };
      const mockTemplate = `
        <html>
          <body>
            {{#eventDescription}}
            <p>{{eventDescription}}</p>
            {{/eventDescription}}
            <p>No description block should appear</p>
          </body>
        </html>
      `;

      mockFs.readFile.mockResolvedValue(mockTemplate);

      const result = await TemplateService.generateTicketEmail(
        eventWithoutDescription,
        mockUser,
        mockEnrollment,
        mockQRCodeDataURL
      );

      // Não deve conter o bloco condicional quando description está vazia
      expect(result.htmlContent).not.toContain('<p></p>');
      expect(result.htmlContent).toContain('No description block should appear');
    });

    it('deve formatar datas corretamente em português', async () => {
      const mockTemplate = `
        <html>
          <body>
            <p>{{eventDate}}</p>
            <p>{{enrollmentDate}}</p>
          </body>
        </html>
      `;

      mockFs.readFile.mockResolvedValue(mockTemplate);

      const result = await TemplateService.generateTicketEmail(
        mockEvent,
        mockUser,
        mockEnrollment,
        mockQRCodeDataURL
      );

      // As datas devem estar formatadas em português brasileiro
      expect(result.htmlContent).toMatch(/\w+,.*\d{1,2}\s+de\s+\w+\s+de\s+\d{4}/);
    });
  });
});