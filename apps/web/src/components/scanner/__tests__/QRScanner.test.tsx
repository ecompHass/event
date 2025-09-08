import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import QRScanner from '../QRScanner';

describe('QRScanner', () => {
  const defaultProps = {
    onScan: jest.fn(),
    onError: jest.fn(),
    isActive: true,
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should not render when isActive is false', () => {
    render(<QRScanner {...defaultProps} isActive={false} />);
    
    expect(screen.queryByText('Scanner QR Code')).not.toBeInTheDocument();
  });

  it('should render scanner interface when isActive is true', () => {
    render(<QRScanner {...defaultProps} />);
    
    expect(screen.getByText('Scanner QR Code')).toBeInTheDocument();
    expect(screen.getAllByText('Fechar')[0]).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = jest.fn();
    render(<QRScanner {...defaultProps} onClose={onClose} />);
    
    fireEvent.click(screen.getAllByText('Fechar')[0]);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should show footer instructions', () => {
    render(<QRScanner {...defaultProps} />);
    
    expect(screen.getByText(/Certifique-se de que o QR Code esteja bem iluminado e focado/)).toBeInTheDocument();
  });

  it('should have correct component structure', () => {
    render(<QRScanner {...defaultProps} />);
    
    // Verificar se tem as classes CSS principais
    expect(document.querySelector('.fixed.inset-0')).toBeInTheDocument();
    expect(document.querySelector('.bg-white.p-4')).toBeInTheDocument();
  });
});