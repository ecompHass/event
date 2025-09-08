import QRCode from 'qrcode';
import { QRCodeData } from '@event-platform/shared-types';
import { CryptoUtils } from '../utils/crypto';

export class QRCodeService {
  static generateQRCodeData(enrollmentId: string, eventId: string, userId: string): QRCodeData {
    const generatedAt = new Date().toISOString();
    const dataToSign = `${enrollmentId}:${eventId}:${userId}:${generatedAt}`;
    const signature = CryptoUtils.generateSignature(dataToSign);

    return {
      enrollmentId,
      eventId,
      userId,
      generatedAt,
      signature
    };
  }

  static async generateQRCode(qrCodeData: QRCodeData): Promise<string> {
    try {
      // Convert data to JSON string for QR Code
      const qrCodeString = JSON.stringify(qrCodeData);
      
      // Generate base64 data URL
      const qrCodeDataURL = await QRCode.toDataURL(qrCodeString, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      return qrCodeDataURL;
    } catch (error) {
      console.error('Failed to generate QR Code:', error);
      throw new Error('Failed to generate QR Code');
    }
  }

  static generateQRCodeHash(qrCodeData: QRCodeData): string {
    const dataString = JSON.stringify(qrCodeData);
    return CryptoUtils.generateHash(dataString);
  }

  static verifyQRCodeData(qrCodeData: QRCodeData): boolean {
    const { enrollmentId, eventId, userId, generatedAt, signature } = qrCodeData;
    const dataToVerify = `${enrollmentId}:${eventId}:${userId}:${generatedAt}`;
    
    return CryptoUtils.verifySignature(dataToVerify, signature);
  }
}

export const qrCodeService = QRCodeService;