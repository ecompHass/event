declare module '@zxing/library' {
  export class BrowserMultiFormatReader {
    constructor(hints?: Map<any, any>);
    decodeFromVideoDevice(
      deviceId: string | undefined,
      video: HTMLVideoElement,
      callback: (result: Result | null, error: Error | null) => void
    ): void;
    reset(): void;
  }

  export class Result {
    getText(): string;
    getBarcodeFormat(): BarcodeFormat;
    getTimestamp(): number;
  }

  export enum DecodeHintType {
    POSSIBLE_FORMATS = 'POSSIBLE_FORMATS'
  }

  export enum BarcodeFormat {
    QR_CODE = 'QR_CODE'
  }
}