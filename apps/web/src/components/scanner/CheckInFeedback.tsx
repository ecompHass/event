'use client';

import { useEffect, useState } from 'react';
import { CheckInResponse } from '@event-platform/shared-types';

interface CheckInFeedbackProps {
  result: CheckInResponse | null;
  isVisible: boolean;
  onClose: () => void;
  onContinue: () => void;
}

interface FeedbackConfig {
  bgColor: string;
  iconColor: string;
  icon: string;
  title: string;
  sound?: string;
}

// Constants for better maintainability
const FEEDBACK_AUTO_CLOSE_DELAY = 3000; // 3 seconds
const SOUND_FREQUENCIES = {
  SUCCESS: { primary: 800, secondary: 1000 },
  WARNING: 600,
  ERROR: 400
} as const;

const SOUND_DURATIONS = {
  SHORT: 150,
  MEDIUM: 300,
  LONG: 500
} as const;

const CheckInFeedback = ({ result, isVisible, onClose, onContinue }: CheckInFeedbackProps) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [playSound, setPlaySound] = useState(true);

  useEffect(() => {
    if (isVisible && result) {
      setShowFeedback(true);
      
      // Play feedback sound if enabled
      if (playSound) {
        const sound = getFeedbackConfig(result).sound;
        if (sound) {
          playFeedbackSound(sound);
        }
      }

      // Auto-hide after defined delay for non-critical states
      if (result.data?.status === 'success') {
        const timer = setTimeout(() => {
          handleContinue();
        }, FEEDBACK_AUTO_CLOSE_DELAY);
        
        return () => clearTimeout(timer);
      }
    } else {
      setShowFeedback(false);
    }
  }, [isVisible, result, playSound]);

  const getFeedbackConfig = (checkInResult: CheckInResponse): FeedbackConfig => {
    const status = checkInResult.data?.status || 'invalid';

    switch (status) {
      case 'success':
        return {
          bgColor: 'bg-green-500',
          iconColor: 'text-white',
          icon: '✓',
          title: 'Check-in Realizado!',
          sound: 'success'
        };
        
      case 'duplicate':
        return {
          bgColor: 'bg-yellow-500',
          iconColor: 'text-white',
          icon: '⚠️',
          title: 'Já Realizado',
          sound: 'warning'
        };
        
      case 'invalid':
      default:
        return {
          bgColor: 'bg-red-500',
          iconColor: 'text-white',
          icon: '✕',
          title: 'QR Code Inválido',
          sound: 'error'
        };
    }
  };

  const playFeedbackSound = (soundType: string) => {
    try {
      // Create audio context for better browser compatibility
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      let frequency: number;
      let duration: number;
      
      switch (soundType) {
        case 'success':
          // Two ascending tones for success
          playTone(audioContext, SOUND_FREQUENCIES.SUCCESS.primary, SOUND_DURATIONS.SHORT);
          setTimeout(() => playTone(audioContext, SOUND_FREQUENCIES.SUCCESS.secondary, SOUND_DURATIONS.SHORT), 200);
          break;
          
        case 'warning':
          // Single medium tone for warning
          playTone(audioContext, SOUND_FREQUENCIES.WARNING, SOUND_DURATIONS.MEDIUM);
          break;
          
        case 'error':
        default:
          // Low tone for error
          playTone(audioContext, SOUND_FREQUENCIES.ERROR, SOUND_DURATIONS.LONG);
          break;
      }
    } catch (error) {
      console.warn('Could not play feedback sound:', error);
    }
  };

  const playTone = (audioContext: AudioContext, frequency: number, duration: number) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
  };

  const handleContinue = () => {
    setShowFeedback(false);
    onContinue();
  };

  const handleClose = () => {
    setShowFeedback(false);
    onClose();
  };

  const toggleSound = () => {
    setPlaySound(prev => !prev);
  };

  if (!showFeedback || !result) {
    return null;
  }

  const config = getFeedbackConfig(result);
  const isSuccess = result.data?.status === 'success';
  const isDuplicate = result.data?.status === 'duplicate';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay with feedback color */}
      <div className={`absolute inset-0 ${config.bgColor} opacity-90 transition-all duration-500`} />
      
      {/* Feedback content */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header with icon */}
        <div className={`${config.bgColor} p-6 text-center`}>
          <div className={`text-6xl mb-4 ${config.iconColor} animate-bounce`}>
            {config.icon}
          </div>
          <h2 className="text-2xl font-bold text-white">
            {config.title}
          </h2>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-700 text-center mb-4">
            {result.message}
          </p>
          
          {result.data && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              {result.data.userName && (
                <div className="text-center">
                  <p className="text-sm text-gray-600">Participante:</p>
                  <p className="font-semibold text-gray-900">{result.data.userName}</p>
                </div>
              )}
              
              {isSuccess && result.data.checkedInAt && (
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">
                    Check-in: {new Date(result.data.checkedInAt).toLocaleTimeString('pt-BR')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 justify-center">
            {(isDuplicate || !isSuccess) && (
              <button
                onClick={handleContinue}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-colors min-h-[48px]"
              >
                Tentar Novamente
              </button>
            )}
            
            {isSuccess && (
              <button
                onClick={handleContinue}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-4 rounded-lg transition-colors min-h-[48px]"
              >
                Próximo Check-in
              </button>
            )}
            
            <button
              onClick={handleClose}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-colors min-h-[48px]"
            >
              Fechar
            </button>
          </div>

          {/* Sound toggle */}
          <div className="flex justify-center mt-4">
            <button
              onClick={toggleSound}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-2"
            >
              <span>{playSound ? '🔊' : '🔇'}</span>
              <span>{playSound ? 'Som ativo' : 'Som desativado'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckInFeedback;