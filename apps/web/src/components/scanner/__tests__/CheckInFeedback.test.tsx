import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CheckInFeedback from '../CheckInFeedback';
import { CheckInResponse } from '@event-platform/shared-types';

// Mock Audio Context for sound tests
const mockAudioContext = {
  createOscillator: jest.fn(() => ({
    connect: jest.fn(),
    frequency: { value: 0 },
    type: 'sine',
    start: jest.fn(),
    stop: jest.fn(),
  })),
  createGain: jest.fn(() => ({
    connect: jest.fn(),
    gain: {
      setValueAtTime: jest.fn(),
      exponentialRampToValueAtTime: jest.fn(),
    },
  })),
  currentTime: 0,
  destination: {},
};

// Mock Web Audio API
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: jest.fn(() => mockAudioContext),
});

Object.defineProperty(window, 'webkitAudioContext', {
  writable: true,
  value: jest.fn(() => mockAudioContext),
});

describe('CheckInFeedback', () => {
  const mockOnClose = jest.fn();
  const mockOnContinue = jest.fn();

  const successResult: CheckInResponse = {
    success: true,
    message: 'Check-in realizado com sucesso',
    data: {
      enrollmentId: 'enrollment-123',
      userId: 'user-456',
      userName: 'João Silva',
      status: 'success',
      checkedInAt: '2025-09-05T15:30:00.000Z',
    },
    timestamp: '2025-09-05T15:30:00.000Z',
  };

  const duplicateResult: CheckInResponse = {
    success: false,
    message: 'Check-in já foi realizado anteriormente',
    data: {
      enrollmentId: 'enrollment-123',
      userId: 'user-456',
      userName: 'João Silva',
      status: 'duplicate',
      checkedInAt: '2025-09-05T15:30:00.000Z',
    },
    timestamp: '2025-09-05T15:30:00.000Z',
  };

  const invalidResult: CheckInResponse = {
    success: false,
    message: 'QR Code inválido: assinatura não confere',
    data: {
      enrollmentId: 'enrollment-123',
      userId: 'user-456',
      userName: '',
      status: 'invalid',
      checkedInAt: '2025-09-05T15:30:00.000Z',
    },
    timestamp: '2025-09-05T15:30:00.000Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Visibility', () => {
    it('should not render when isVisible is false', () => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={false}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(screen.queryByText('Check-in Realizado!')).not.toBeInTheDocument();
    });

    it('should not render when result is null', () => {
      render(
        <CheckInFeedback
          result={null}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(screen.queryByText('Check-in Realizado!')).not.toBeInTheDocument();
    });

    it('should render when both isVisible and result are provided', () => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(screen.getByText('Check-in Realizado!')).toBeInTheDocument();
    });
  });

  describe('Success State', () => {
    beforeEach(() => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );
    });

    it('should display success feedback with correct styling', () => {
      expect(screen.getByText('Check-in Realizado!')).toBeInTheDocument();
      expect(screen.getByText('✓')).toBeInTheDocument();
      expect(screen.getByText(successResult.message)).toBeInTheDocument();
    });

    it('should display participant information', () => {
      expect(screen.getByText('Participante:')).toBeInTheDocument();
      expect(screen.getByText('João Silva')).toBeInTheDocument();
    });

    it('should display check-in timestamp', () => {
      expect(screen.getByText(/Check-in:/)).toBeInTheDocument();
    });

    it('should show "Próximo Check-in" button for success', () => {
      expect(screen.getByText('Próximo Check-in')).toBeInTheDocument();
    });

    it('should auto-close after 3 seconds for success', () => {
      jest.advanceTimersByTime(3000);
      expect(mockOnContinue).toHaveBeenCalled();
    });

    it('should call onContinue when "Próximo Check-in" is clicked', () => {
      fireEvent.click(screen.getByText('Próximo Check-in'));
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Duplicate State', () => {
    beforeEach(() => {
      render(
        <CheckInFeedback
          result={duplicateResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );
    });

    it('should display duplicate feedback with correct styling', () => {
      expect(screen.getByText('Já Realizado')).toBeInTheDocument();
      expect(screen.getByText('⚠️')).toBeInTheDocument();
      expect(screen.getByText(duplicateResult.message)).toBeInTheDocument();
    });

    it('should show "Tentar Novamente" button for duplicate', () => {
      expect(screen.getByText('Tentar Novamente')).toBeInTheDocument();
    });

    it('should not auto-close for duplicate (no timer)', () => {
      jest.advanceTimersByTime(5000);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('should call onContinue when "Tentar Novamente" is clicked', () => {
      fireEvent.click(screen.getByText('Tentar Novamente'));
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Invalid State', () => {
    beforeEach(() => {
      render(
        <CheckInFeedback
          result={invalidResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );
    });

    it('should display invalid feedback with correct styling', () => {
      expect(screen.getByText('QR Code Inválido')).toBeInTheDocument();
      expect(screen.getByText('✕')).toBeInTheDocument();
      expect(screen.getByText(invalidResult.message)).toBeInTheDocument();
    });

    it('should show "Tentar Novamente" button for invalid', () => {
      expect(screen.getByText('Tentar Novamente')).toBeInTheDocument();
    });

    it('should not auto-close for invalid (no timer)', () => {
      jest.advanceTimersByTime(5000);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('should call onContinue when "Tentar Novamente" is clicked', () => {
      fireEvent.click(screen.getByText('Tentar Novamente'));
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Common Actions', () => {
    beforeEach(() => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );
    });

    it('should call onClose when "Fechar" is clicked', () => {
      fireEvent.click(screen.getByText('Fechar'));
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should have sound toggle functionality', () => {
      const soundToggle = screen.getByText(/Som ativo/);
      expect(soundToggle).toBeInTheDocument();

      fireEvent.click(soundToggle);
      expect(screen.getByText(/Som desativado/)).toBeInTheDocument();

      fireEvent.click(screen.getByText(/Som desativado/));
      expect(screen.getByText(/Som ativo/)).toBeInTheDocument();
    });
  });

  describe('Sound Feedback', () => {
    beforeEach(() => {
      // Reset audio context mocks
      jest.clearAllMocks();
    });

    it('should attempt to play success sound for success result', () => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(window.AudioContext).toHaveBeenCalled();
      expect(mockAudioContext.createOscillator).toHaveBeenCalled();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
    });

    it('should attempt to play warning sound for duplicate result', () => {
      render(
        <CheckInFeedback
          result={duplicateResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(window.AudioContext).toHaveBeenCalled();
      expect(mockAudioContext.createOscillator).toHaveBeenCalled();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
    });

    it('should attempt to play error sound for invalid result', () => {
      render(
        <CheckInFeedback
          result={invalidResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      expect(window.AudioContext).toHaveBeenCalled();
      expect(mockAudioContext.createOscillator).toHaveBeenCalled();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
    });

    it('should handle audio context errors gracefully', () => {
      // Mock AudioContext to throw error
      (window.AudioContext as jest.Mock).mockImplementation(() => {
        throw new Error('Audio not supported');
      });

      // Should not throw error
      expect(() => {
        render(
          <CheckInFeedback
            result={successResult}
            isVisible={true}
            onClose={mockOnClose}
            onContinue={mockOnContinue}
          />
        );
      }).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );
    });

    it('should have accessible button text', () => {
      expect(screen.getByRole('button', { name: 'Próximo Check-in' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    });

    it('should have proper button sizing for touch targets', () => {
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveClass('min-h-[48px]');
      });
    });
  });

  describe('Animation and Transitions', () => {
    it('should have bounce animation on icon', () => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      const icon = screen.getByText('✓');
      expect(icon).toHaveClass('animate-bounce');
    });

    it('should have transition classes for smooth color changes', () => {
      render(
        <CheckInFeedback
          result={successResult}
          isVisible={true}
          onClose={mockOnClose}
          onContinue={mockOnContinue}
        />
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveClass('transition-colors');
      });
    });
  });
});