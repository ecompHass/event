import { EnrollmentService } from '../services/enrollment';
import { QRCodeService } from '../services/qr-code';
import { TemplateService } from '../services/template';
import { emailService } from '../services/email';
import { pool } from '../config/database';

// Mock all dependencies
jest.mock('../config/database');
jest.mock('../services/email');
jest.mock('../services/qr-code');
jest.mock('../services/template');
jest.mock('../config/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;
const mockEmailService = emailService as jest.Mocked<typeof emailService>;
const mockQRCodeService = QRCodeService as jest.Mocked<typeof QRCodeService>;
const mockTemplateService = TemplateService as jest.Mocked<typeof TemplateService>;

describe('Ticket Email Integration', () => {
  let enrollmentService: EnrollmentService;
  const userId = '550e8400-e29b-41d4-a716-446655440000';
  const eventId = '550e8400-e29b-41d4-a716-446655440001';
  const enrollmentId = '550e8400-e29b-41d4-a716-446655440002';

  beforeEach(() => {
    jest.clearAllMocks();
    enrollmentService = new EnrollmentService();
  });

  describe('createEnrollment with email sending', () => {
    it('deve criar inscrição e enviar e-mail com ticket successfully', async () => {
      // Mock database queries
      mockPool.query
        // Event exists check
        .mockResolvedValueOnce({
          rows: [{ id: eventId }]
        })
        // User not already enrolled check
        .mockResolvedValueOnce({
          rows: []
        })
        // Create enrollment
        .mockResolvedValueOnce({
          rows: [{
            id: enrollmentId,
            eventId: eventId,
            userId: userId,
            status: 'confirmed',
            created_at: new Date('2025-09-04T10:00:00Z')
          }]
        })
        // Get enrollment with full data for email processing
        .mockResolvedValueOnce({
          rows: [{
            id: enrollmentId,
            event_id: eventId,
            user_id: userId,
            status: 'confirmed',
            created_at: new Date('2025-09-04T10:00:00Z'),
            updated_at: new Date('2025-09-04T10:00:00Z'),
            event_name: 'Evento de Teste',
            event_date: new Date('2025-12-25T19:00:00Z'),
            event_location: 'Igreja Central, São Paulo - SP',
            event_description: 'Um evento incrível',
            user_name: 'João Silva',
            user_email: 'joao@test.com'
          }]
        })
        // Update enrollment with QR code hash and sent timestamp
        .mockResolvedValueOnce({
          rows: []
        });

      // Mock QR Code service
      const mockQRCodeData = {
        enrollmentId,
        eventId,
        userId,
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      };
      
      mockQRCodeService.generateQRCodeData.mockReturnValue(mockQRCodeData);
      mockQRCodeService.generateQRCode.mockResolvedValue('data:image/png;base64,mock-qr-code');
      mockQRCodeService.generateQRCodeHash.mockReturnValue('mock-hash');

      // Mock template service
      const mockTicketEmail = {
        to: 'joao@test.com',
        subject: '🎫 Seu ingresso para Evento de Teste',
        htmlContent: '<html><body>Mock email</body></html>',
        enrollmentId,
        eventName: 'Evento de Teste'
      };
      
      mockTemplateService.generateTicketEmail.mockResolvedValue(mockTicketEmail);

      // Mock email service
      mockEmailService.sendTicketEmail.mockResolvedValue();

      // Execute the enrollment creation
      const result = await enrollmentService.createEnrollment(eventId, userId);

      // Wait for the async email processing to complete
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        id: enrollmentId,
        eventId: eventId,
        userId: userId,
        status: 'confirmed',
        createdAt: '2025-09-04T10:00:00.000Z'
      });

      // Verify QR Code generation was called
      expect(mockQRCodeService.generateQRCodeData).toHaveBeenCalledWith(
        enrollmentId,
        eventId,
        userId
      );
      expect(mockQRCodeService.generateQRCode).toHaveBeenCalledWith(mockQRCodeData);
      expect(mockQRCodeService.generateQRCodeHash).toHaveBeenCalledWith(mockQRCodeData);

      // Verify template generation was called
      expect(mockTemplateService.generateTicketEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Evento de Teste',
          date: new Date('2025-12-25T19:00:00Z'),
          location: 'Igreja Central, São Paulo - SP'
        }),
        expect.objectContaining({
          name: 'João Silva',
          email: 'joao@test.com'
        }),
        expect.objectContaining({
          id: enrollmentId
        }),
        'data:image/png;base64,mock-qr-code'
      );

      // Verify email was sent
      expect(mockEmailService.sendTicketEmail).toHaveBeenCalledWith(mockTicketEmail);

      // Verify enrollment was updated with QR code hash
      expect(mockPool.query).toHaveBeenCalledWith(
        'UPDATE enrollments SET qr_code_hash = $1, ticket_sent_at = NOW() WHERE id = $2',
        ['mock-hash', enrollmentId]
      );
    });

    it('deve criar inscrição mesmo se envio de e-mail falhar', async () => {
      // Mock successful enrollment creation
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ id: eventId }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{
            id: enrollmentId,
            eventId: eventId,
            userId: userId,
            status: 'confirmed',
            created_at: new Date('2025-09-04T10:00:00Z')
          }]
        })
        .mockResolvedValueOnce({
          rows: [{
            id: enrollmentId,
            event_id: eventId,
            user_id: userId,
            status: 'confirmed',
            created_at: new Date('2025-09-04T10:00:00Z'),
            updated_at: new Date('2025-09-04T10:00:00Z'),
            event_name: 'Evento de Teste',
            event_date: new Date('2025-12-25T19:00:00Z'),
            event_location: 'Igreja Central, São Paulo - SP',
            event_description: 'Um evento incrível',
            user_name: 'João Silva',
            user_email: 'joao@test.com'
          }]
        });

      // Mock QR Code services to succeed
      mockQRCodeService.generateQRCodeData.mockReturnValue({
        enrollmentId,
        eventId,
        userId,
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      });
      mockQRCodeService.generateQRCode.mockResolvedValue('data:image/png;base64,mock-qr-code');
      mockQRCodeService.generateQRCodeHash.mockReturnValue('mock-hash');

      // Mock template service to succeed
      mockTemplateService.generateTicketEmail.mockResolvedValue({
        to: 'joao@test.com',
        subject: '🎫 Seu ingresso para Evento de Teste',
        htmlContent: '<html><body>Mock email</body></html>',
        enrollmentId,
        eventName: 'Evento de Teste'
      });

      // Mock email service to fail
      mockEmailService.sendTicketEmail.mockRejectedValue(new Error('SMTP Error'));

      const result = await enrollmentService.createEnrollment(eventId, userId);

      // Wait for the async email processing to complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Enrollment should still be successful
      expect(result.success).toBe(true);
      expect(result.data?.id).toBe(enrollmentId);
    });
  });
});