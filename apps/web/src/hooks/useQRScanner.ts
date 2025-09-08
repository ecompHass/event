'use client';

import { useState, useCallback } from 'react';

interface QRScanResult {
  data: string;
  timestamp: Date;
  enrollmentId?: string;
}

interface ScannerState {
  isActive: boolean;
  isScanning: boolean;
  lastScanResult: QRScanResult | null;
  error: string | null;
}

export const useQRScanner = () => {
  const [state, setState] = useState<ScannerState>({
    isActive: false,
    isScanning: false,
    lastScanResult: null,
    error: null,
  });

  const startScanner = useCallback(() => {
    setState(prev => ({
      ...prev,
      isActive: true,
      isScanning: true,
      error: null,
    }));
  }, []);

  const stopScanner = useCallback(() => {
    setState(prev => ({
      ...prev,
      isActive: false,
      isScanning: false,
    }));
  }, []);

  const handleScanResult = useCallback((data: string) => {
    const result: QRScanResult = {
      data,
      timestamp: new Date(),
      enrollmentId: extractEnrollmentId(data),
    };

    setState(prev => ({
      ...prev,
      lastScanResult: result,
      isScanning: false,
      error: null,
    }));
  }, []);

  const handleScanError = useCallback((error: Error) => {
    setState(prev => ({
      ...prev,
      error: error.message,
      isScanning: false,
    }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const clearLastResult = useCallback(() => {
    setState(prev => ({ ...prev, lastScanResult: null }));
  }, []);

  // Extract enrollment ID from QR code data
  const extractEnrollmentId = (qrData: string): string | undefined => {
    try {
      const data = JSON.parse(qrData);
      return data.enrollmentId || data.id;
    } catch {
      // If not JSON, might be a simple string ID
      return qrData.length === 36 ? qrData : undefined; // UUID length check
    }
  };

  return {
    // State
    isActive: state.isActive,
    isScanning: state.isScanning,
    lastScanResult: state.lastScanResult,
    error: state.error,
    
    // Actions
    startScanner,
    stopScanner,
    handleScanResult,
    handleScanError,
    clearError,
    clearLastResult,
  };
};