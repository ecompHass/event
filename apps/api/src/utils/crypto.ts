import crypto from 'crypto';

export class CryptoUtils {
  private static getSecret(): string {
    const SIGNATURE_SECRET = process.env.QR_SIGNATURE_SECRET;
    
    if (!SIGNATURE_SECRET) {
      throw new Error('QR_SIGNATURE_SECRET environment variable is required for security');
    }
    
    return SIGNATURE_SECRET;
  }

  static generateSignature(data: string): string {
    const SECRET = this.getSecret();
    return crypto
      .createHmac('sha256', SECRET)
      .update(data)
      .digest('hex');
  }

  static verifySignature(data: string, signature: string): boolean {
    const expectedSignature = this.generateSignature(data);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  static generateHash(data: string): string {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }
}