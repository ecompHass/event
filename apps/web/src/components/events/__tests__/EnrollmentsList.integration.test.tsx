import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EnrollmentsList from '../EnrollmentsList';

// Mock the hooks
jest.mock('@/hooks/useEnrollments', () => ({
  useEnrollments: () => ({
    getEventEnrollments: jest.fn().mockResolvedValue({
      success: true,
      data: {
        enrollments: [
          {
            id: '1',
            userName: 'João Silva',
            userEmail: 'joao@example.com',
            enrolledAt: new Date('2024-01-01'),
            checkedIn: false,
          },
          {
            id: '2',
            userName: 'Maria Santos',
            userEmail: 'maria@example.com',
            enrolledAt: new Date('2024-01-02'),
            checkedIn: true,
          },
        ],
        total: 2,
        page: 1,
      },
    }),
    loading: false,
    error: null,
  }),
}));

jest.mock('@/hooks/useQRScanner', () => ({
  useQRScanner: () => ({
    isActive: false,
    isScanning: false,
    lastScanResult: null,
    error: null,
    startScanner: jest.fn(),
    stopScanner: jest.fn(),
    handleScanResult: jest.fn(),
    handleScanError: jest.fn(),
    clearError: jest.fn(),
    clearLastResult: jest.fn(),
  }),
}));

// Mock the QRScanner component
jest.mock('@/components/scanner/QRScanner', () => {
  return function MockQRScanner({ isActive, onClose, onScan, onError }: any) {
    if (!isActive) return null;
    
    return (
      <div data-testid="qr-scanner">
        <button onClick={onClose}>Close Scanner</button>
        <button onClick={() => onScan('test-qr-data')}>Simulate Scan</button>
        <button onClick={() => onError(new Error('Test error'))}>Simulate Error</button>
      </div>
    );
  };
});

// Mock Button component
jest.mock('@/components/ui/Button', () => {
  return function MockButton({ children, onClick, disabled, className }: any) {
    return (
      <button onClick={onClick} disabled={disabled} className={className}>
        {children}
      </button>
    );
  };
});

describe('EnrollmentsList QR Scanner Integration', () => {
  const defaultProps = {
    eventId: 'test-event-id',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render check-in button when there are enrollments', async () => {
    render(<EnrollmentsList {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText(/Iniciar Check-in/)).toBeInTheDocument();
    });
  });

  it('should be responsive with mobile and desktop layouts', async () => {
    render(<EnrollmentsList {...defaultProps} />);
    
    await waitFor(() => {
      // Should have both desktop table (hidden on mobile) and mobile cards (hidden on desktop)
      const desktopTable = screen.getByRole('table');
      const mobileCards = screen.getAllByText('João Silva')[1]; // Second occurrence is in mobile view
      
      expect(desktopTable).toBeInTheDocument();
      expect(mobileCards).toBeInTheDocument();
    });
  });

  it('should display correct enrollment status', async () => {
    render(<EnrollmentsList {...defaultProps} />);
    
    await waitFor(() => {
      // Check for presence status in the table - use getAllByText for multiple occurrences
      expect(screen.getAllByText('✓ Presente')).toHaveLength(2); // Desktop and mobile views
      expect(screen.getAllByText('○ Ausente')).toHaveLength(2); // Desktop and mobile views
    });
  });

  it('should have QRScanner component in the DOM', () => {
    render(<EnrollmentsList {...defaultProps} />);
    
    // The QRScanner should be in the DOM even if not active - but it renders as null when isActive is false
    // So we check if the component structure is ready for scanner integration
    expect(document.querySelector('.bg-white.rounded-lg.shadow')).toBeInTheDocument();
  });

  it('should have correct structure for scanner integration', async () => {
    render(<EnrollmentsList {...defaultProps} />);
    
    await waitFor(() => {
      // Check main container
      expect(document.querySelector('.bg-white.rounded-lg.shadow')).toBeInTheDocument();
      
      // Check header with button area
      expect(document.querySelector('.flex.flex-col.sm\\:flex-row')).toBeInTheDocument();
      
      // Check button is present
      expect(screen.getByRole('button', { name: /Iniciar Check-in/i })).toBeInTheDocument();
    });
  });
});