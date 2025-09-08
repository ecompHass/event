import { QRCodeService } from '../services/qr-code';
import { QRCodeData } from '@event-platform/shared-types';

// Mock QRCode library
jest.mock('qrcode', () => ({
  toDataURL: jest.fn(),
}));

// Mock crypto utils
jest.mock('../utils/crypto', () => ({
  CryptoUtils: {
    generateSignature: jest.fn(),
    verifySignature: jest.fn(),
    generateHash: jest.fn(),
  },
}));

import QRCode from 'qrcode';
import { CryptoUtils } from '../utils/crypto';

const mockQRCode = QRCode as any;
const mockCrypto = CryptoUtils as any;

describe('QRCodeService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateQRCodeData', () => {
    it('deve gerar dados de QR Code com assinatura', () => {
      const enrollmentId = 'enrollment-123';
      const eventId = 'event-456';
      const userId = 'user-789';

      mockCrypto.generateSignature.mockReturnValue('test-signature');

      const result = QRCodeService.generateQRCodeData(enrollmentId, eventId, userId);

      expect(result).toEqual({
        enrollmentId,
        eventId,
        userId,
        generatedAt: expect.any(String),
        signature: 'test-signature'
      });

      expect(mockCrypto.generateSignature).toHaveBeenCalledWith(
        expect.stringContaining(`${enrollmentId}:${eventId}:${userId}:`)
      );
    });
  });

  describe('generateQRCode', () => {
    it('deve gerar QR Code como data URL', async () => {
      const qrCodeData: QRCodeData = {
        enrollmentId: 'enrollment-123',
        eventId: 'event-456',
        userId: 'user-789',
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      };

      const mockDataURL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      mockQRCode.toDataURL.mockResolvedValue(mockDataURL);

      const result = await QRCodeService.generateQRCode(qrCodeData);

      expect(result).toBe(mockDataURL);
      expect(mockQRCode.toDataURL).toHaveBeenCalledWith(
        JSON.stringify(qrCodeData),
        expect.objectContaining({
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        })
      );
    });

    it('deve lançar erro quando falha na geração', async () => {
      const qrCodeData: QRCodeData = {
        enrollmentId: 'enrollment-123',
        eventId: 'event-456',
        userId: 'user-789',
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      };

      mockQRCode.toDataURL.mockRejectedValue(new Error('QR Code generation failed'));

      await expect(QRCodeService.generateQRCode(qrCodeData))
        .rejects.toThrow('Failed to generate QR Code');
    });
  });

  describe('generateQRCodeHash', () => {
    it('deve gerar hash dos dados do QR Code', () => {
      const qrCodeData: QRCodeData = {
        enrollmentId: 'enrollment-123',
        eventId: 'event-456',
        userId: 'user-789',
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      };

      mockCrypto.generateHash.mockReturnValue('test-hash');

      const result = QRCodeService.generateQRCodeHash(qrCodeData);

      expect(result).toBe('test-hash');
      expect(mockCrypto.generateHash).toHaveBeenCalledWith(JSON.stringify(qrCodeData));
    });
  });

  describe('verifyQRCodeData', () => {
    it('deve verificar dados válidos do QR Code', () => {
      const qrCodeData: QRCodeData = {
        enrollmentId: 'enrollment-123',
        eventId: 'event-456',
        userId: 'user-789',
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'test-signature'
      };

      mockCrypto.verifySignature.mockReturnValue(true);

      const result = QRCodeService.verifyQRCodeData(qrCodeData);

      expect(result).toBe(true);
      expect(mockCrypto.verifySignature).toHaveBeenCalledWith(
        'enrollment-123:event-456:user-789:2025-09-04T10:00:00Z',
        'test-signature'
      );
    });

    it('deve rejeitar dados inválidos do QR Code', () => {
      const qrCodeData: QRCodeData = {
        enrollmentId: 'enrollment-123',
        eventId: 'event-456',
        userId: 'user-789',
        generatedAt: '2025-09-04T10:00:00Z',
        signature: 'invalid-signature'
      };

      mockCrypto.verifySignature.mockReturnValue(false);

      const result = QRCodeService.verifyQRCodeData(qrCodeData);

      expect(result).toBe(false);
    });
  });
});