export const BrowserMultiFormatReader = jest.fn().mockImplementation(() => ({
  decodeFromVideoDevice: jest.fn(),
  reset: jest.fn(),
}));

export const DecodeHintType = {
  POSSIBLE_FORMATS: 'POSSIBLE_FORMATS',
};

export const BarcodeFormat = {
  QR_CODE: 'QR_CODE',
};