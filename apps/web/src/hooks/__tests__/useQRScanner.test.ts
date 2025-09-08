import { renderHook, act } from '@testing-library/react';
import { useQRScanner } from '../useQRScanner';

describe('useQRScanner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useQRScanner());

    expect(result.current.isActive).toBe(false);
    expect(result.current.isScanning).toBe(false);
    expect(result.current.lastScanResult).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('should start scanner correctly', () => {
    const { result } = renderHook(() => useQRScanner());

    act(() => {
      result.current.startScanner();
    });

    expect(result.current.isActive).toBe(true);
    expect(result.current.isScanning).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('should stop scanner correctly', () => {
    const { result } = renderHook(() => useQRScanner());

    // First start the scanner
    act(() => {
      result.current.startScanner();
    });

    // Then stop it
    act(() => {
      result.current.stopScanner();
    });

    expect(result.current.isActive).toBe(false);
    expect(result.current.isScanning).toBe(false);
  });

  it('should handle scan result correctly', () => {
    const { result } = renderHook(() => useQRScanner());
    const testData = 'test-qr-data';

    act(() => {
      result.current.handleScanResult(testData);
    });

    expect(result.current.lastScanResult).toMatchObject({
      data: testData,
      timestamp: expect.any(Date),
      enrollmentId: undefined, // since test data is not JSON
    });
    expect(result.current.isScanning).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should extract enrollment ID from JSON data', () => {
    const { result } = renderHook(() => useQRScanner());
    const testData = JSON.stringify({ enrollmentId: 'test-123' });

    act(() => {
      result.current.handleScanResult(testData);
    });

    expect(result.current.lastScanResult?.enrollmentId).toBe('test-123');
  });

  it('should extract enrollment ID from id field', () => {
    const { result } = renderHook(() => useQRScanner());
    const testData = JSON.stringify({ id: 'test-456' });

    act(() => {
      result.current.handleScanResult(testData);
    });

    expect(result.current.lastScanResult?.enrollmentId).toBe('test-456');
  });

  it('should handle UUID string as enrollment ID', () => {
    const { result } = renderHook(() => useQRScanner());
    const testUuid = '550e8400-e29b-41d4-a716-446655440000';

    act(() => {
      result.current.handleScanResult(testUuid);
    });

    expect(result.current.lastScanResult?.enrollmentId).toBe(testUuid);
  });

  it('should not extract enrollment ID from non-UUID string', () => {
    const { result } = renderHook(() => useQRScanner());
    const testData = 'not-a-uuid';

    act(() => {
      result.current.handleScanResult(testData);
    });

    expect(result.current.lastScanResult?.enrollmentId).toBeUndefined();
  });

  it('should handle scan error correctly', () => {
    const { result } = renderHook(() => useQRScanner());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleScanError(testError);
    });

    expect(result.current.error).toBe('Test error');
    expect(result.current.isScanning).toBe(false);
  });

  it('should clear error correctly', () => {
    const { result } = renderHook(() => useQRScanner());
    const testError = new Error('Test error');

    // First set an error
    act(() => {
      result.current.handleScanError(testError);
    });

    // Then clear it
    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it('should clear last result correctly', () => {
    const { result } = renderHook(() => useQRScanner());
    const testData = 'test-data';

    // First set a result
    act(() => {
      result.current.handleScanResult(testData);
    });

    // Then clear it
    act(() => {
      result.current.clearLastResult();
    });

    expect(result.current.lastScanResult).toBeNull();
  });
});