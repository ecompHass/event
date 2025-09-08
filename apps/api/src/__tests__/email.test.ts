import { EmailService } from '../services/email';
import { TicketEmail } from '@event-platform/shared-types';

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn(),
    verify: jest.fn(),
  })),
}));

describe('EmailService', () => {
  let emailService: EmailService;
  let mockTransporter: any;

  beforeEach(() => {
    jest.clearAllMocks();
    emailService = new EmailService();
    mockTransporter = (emailService as any).transporter;
  });

  describe('sendTicketEmail', () => {
    it('deve enviar e-mail de ticket com sucesso', async () => {
      const ticketData: TicketEmail = {
        to: 'usuario@test.com',
        subject: '🎫 Seu ingresso para Evento Teste',
        htmlContent: '<html><body>Seu ingresso</body></html>',
        enrollmentId: 'enrollment-123',
        eventName: 'Evento Teste'
      };

      mockTransporter.sendMail.mockResolvedValueOnce({
        messageId: 'test-message-id'
      });

      await expect(emailService.sendTicketEmail(ticketData)).resolves.not.toThrow();

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: process.env.SMTP_FROM || 'noreply@eventplatform.com',
        to: ticketData.to,
        subject: ticketData.subject,
        html: ticketData.htmlContent,
      });
    });

    it('deve lançar erro quando falha no envio', async () => {
      const ticketData: TicketEmail = {
        to: 'usuario@test.com',
        subject: 'Test Subject',
        htmlContent: '<html>Test</html>',
        enrollmentId: 'enrollment-123',
        eventName: 'Evento Teste'
      };

      mockTransporter.sendMail.mockRejectedValueOnce(new Error('SMTP Error'));

      await expect(emailService.sendTicketEmail(ticketData))
        .rejects.toThrow('Failed to send ticket email');
    });
  });

  describe('verifyConnection', () => {
    it('deve retornar true quando conexão é válida', async () => {
      mockTransporter.verify.mockResolvedValueOnce(true);

      const result = await emailService.verifyConnection();
      expect(result).toBe(true);
    });

    it('deve retornar false quando conexão falha', async () => {
      mockTransporter.verify.mockRejectedValueOnce(new Error('Connection failed'));

      const result = await emailService.verifyConnection();
      expect(result).toBe(false);
    });
  });
});