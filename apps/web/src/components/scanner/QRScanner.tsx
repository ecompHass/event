'use client';

import { useState, useEffect, useRef } from 'react';
import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat, Result } from '@zxing/library';
import Button from '@/components/ui/Button';
import CheckInFeedback from './CheckInFeedback';
import { useCheckIn } from '@/hooks/useCheckIn';

interface QRScannerProps {
  eventId: string;
  onScan?: (data: string) => void;
  onError?: (error: Error) => void;
  onCheckInSuccess?: (result: any) => void;
  isActive: boolean;
  onClose: () => void;
}

interface ScannerState {
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean | null;
}

interface QRScanResult {
  data: string;
  timestamp: Date;
  enrollmentId?: string;
}

const QRScanner = ({ eventId, onScan, onError, onCheckInSuccess, isActive, onClose }: QRScannerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [state, setState] = useState<ScannerState>({
    isActive: false,
    isLoading: false,
    error: null,
    hasPermission: null,
  });

  const [showFeedback, setShowFeedback] = useState(false);
  const { processCheckIn, isLoading: isProcessingCheckIn, result: checkInResult, clearResult } = useCheckIn();

  // Initialize scanner with QR Code format hints
  useEffect(() => {
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
    codeReaderRef.current = new BrowserMultiFormatReader(hints);

    return () => {
      stopScanning();
    };
  }, []);

  // Start/stop scanning based on isActive prop
  useEffect(() => {
    if (isActive && !state.isActive) {
      startScanning();
    } else if (!isActive && state.isActive) {
      stopScanning();
    }
  }, [isActive, state.isActive]);

  const startScanning = async () => {
    if (!codeReaderRef.current || !videoRef.current) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Request camera permissions and start video stream
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        isActive: true, 
        hasPermission: true 
      }));

      // Start continuous scanning
      codeReaderRef.current.decodeFromVideoDevice(
        undefined, // Use default video device
        videoRef.current,
        async (result: Result | null, error: Error | null) => {
          if (result) {
            const scanResult: QRScanResult = {
              data: result.getText(),
              timestamp: new Date(),
              enrollmentId: extractEnrollmentId(result.getText())
            };
            
            // Call legacy onScan callback if provided
            if (onScan) {
              onScan(scanResult.data);
            }

            // Process check-in with the new system
            await handleQRCodeScan(scanResult.data);
          }
          
          if (error && !(error.name === 'NotFoundException')) {
            // Only report non-routine errors
            console.error('QR Scanner error:', error);
          }
        }
      );

    } catch (error) {
      console.error('Failed to start camera:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('Permission denied') || errorMessage.includes('NotAllowedError')) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          hasPermission: false,
          error: 'Permissão de câmera negada. Por favor, permita o acesso à câmera.' 
        }));
      } else {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: `Erro ao acessar câmera: ${errorMessage}` 
        }));
      }
      
      onError(error instanceof Error ? error : new Error(errorMessage));
    }
  };

  const stopScanning = () => {
    // Stop the video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Stop the code reader
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
    }

    // Reset video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setState(prev => ({ ...prev, isActive: false }));
  };

  const handleQRCodeScan = async (qrData: string) => {
    try {
      // Stop scanning while processing
      stopScanning();
      
      // Process the check-in
      const result = await processCheckIn(eventId, qrData);
      
      // Show feedback
      setShowFeedback(true);
      
      // Call success callback if check-in was successful
      if (result.success && onCheckInSuccess) {
        onCheckInSuccess(result);
      }
      
    } catch (error) {
      console.error('Error processing check-in:', error);
      if (onError) {
        onError(error instanceof Error ? error : new Error('Check-in processing failed'));
      }
    }
  };

  const handleFeedbackClose = () => {
    setShowFeedback(false);
    clearResult();
    handleClose();
  };

  const handleFeedbackContinue = () => {
    setShowFeedback(false);
    clearResult();
    // Restart scanning for next QR code
    if (isActive) {
      setTimeout(() => {
        startScanning();
      }, 500);
    }
  };

  const extractEnrollmentId = (qrData: string): string | undefined => {
    // Extract enrollment ID from QR code data
    // This will be implemented in conjunction with QR code generation from Story 2.4
    try {
      const data = JSON.parse(qrData);
      return data.enrollmentId || data.id;
    } catch {
      // If not JSON, might be a simple string ID
      return qrData.length === 36 ? qrData : undefined; // UUID length check
    }
  };

  const handleClose = () => {
    stopScanning();
    onClose();
  };

  if (!isActive) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-white p-4 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Scanner QR Code
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={handleClose}
          className="text-gray-600 min-h-[44px] px-4"
        >
          <span className="text-lg mr-2">✕</span>
          <span className="hidden sm:inline">Fechar</span>
          <span className="sm:hidden">Fechar</span>
        </Button>
      </div>

      {/* Scanner Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {(state.isLoading || isProcessingCheckIn) && (
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mx-auto mb-4"></div>
            <p>
              {state.isLoading ? 'Iniciando câmera...' : 'Processando check-in...'}
            </p>
          </div>
        )}

        {state.error && (
          <div className="bg-red-500 text-white p-4 rounded-lg text-center max-w-md">
            <div className="mb-2">❌</div>
            <p className="mb-4">{state.error}</p>
            {state.hasPermission === false && (
              <div className="text-sm">
                <p className="mb-2">Para usar o scanner:</p>
                <ol className="list-decimal list-inside text-left space-y-1">
                  <li>Clique no ícone da câmera na barra de endereço</li>
                  <li>Selecione "Sempre permitir"</li>
                  <li>Recarregue a página</li>
                </ol>
              </div>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setState(prev => ({ ...prev, error: null }))}
              className="mt-3 min-h-[44px]"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {state.isActive && !state.error && !isProcessingCheckIn && (
          <div className="relative max-w-md w-full mx-4 sm:mx-0">
            {/* Video element for camera feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-auto rounded-lg border-4 border-white shadow-lg"
              style={{ aspectRatio: '4/3' }}
            />
            
            {/* Scanning overlay */}
            <div className="absolute inset-0 border-4 border-transparent">
              {/* Corner indicators */}
              <div className="absolute top-2 left-2 w-6 h-6 border-l-4 border-t-4 border-blue-400"></div>
              <div className="absolute top-2 right-2 w-6 h-6 border-r-4 border-t-4 border-blue-400"></div>
              <div className="absolute bottom-2 left-2 w-6 h-6 border-l-4 border-b-4 border-blue-400"></div>
              <div className="absolute bottom-2 right-2 w-6 h-6 border-r-4 border-b-4 border-blue-400"></div>
              
              {/* Scanning line animation */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-0.5 bg-blue-400 animate-pulse"></div>
            </div>

            {/* Instructions */}
            <div className="mt-4 text-center text-white px-2">
              <p className="text-sm sm:text-base">
                📱 Posicione o QR Code dentro da área demarcada
              </p>
              <p className="text-xs sm:text-sm text-gray-300 mt-2">
                Mantenha o dispositivo firme e próximo ao código
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer with additional controls */}
      <div className="bg-gray-800 p-4 text-center">
        <p className="text-gray-300 text-sm">
          Certifique-se de que o QR Code esteja bem iluminado e focado
        </p>
      </div>

      {/* Check-in Feedback Modal */}
      <CheckInFeedback
        result={checkInResult}
        isVisible={showFeedback}
        onClose={handleFeedbackClose}
        onContinue={handleFeedbackContinue}
      />
    </div>
  );
};

export default QRScanner;