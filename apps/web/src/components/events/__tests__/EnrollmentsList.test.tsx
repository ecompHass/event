import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import EnrollmentsList from '../EnrollmentsList';
import { useEnrollments } from '@/hooks/useEnrollments';

// Mock the useEnrollments hook
jest.mock('@/hooks/useEnrollments');
const mockUseEnrollments = useEnrollments as jest.MockedFunction<typeof useEnrollments>;

// Mock enrollment data
const mockEnrollments = [
  {
    id: 'enrollment-1',
    userId: 'user-1',
    userName: 'João Silva',
    userEmail: 'joao@exemplo.com',
    status: 'confirmed' as const,
    checkedIn: false,
    enrolledAt: new Date('2025-09-04T10:00:00Z')
  },
  {
    id: 'enrollment-2',
    userId: 'user-2',
    userName: 'Maria Santos',
    userEmail: 'maria@exemplo.com',
    status: 'confirmed' as const,
    checkedIn: true,
    enrolledAt: new Date('2025-09-04T11:00:00Z')
  }
];

describe('EnrollmentsList Component', () => {
  const mockGetEventEnrollments = jest.fn();
  const mockClearError = jest.fn();

  beforeEach(() => {
    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      getEventEnrollments: mockGetEventEnrollments,
      clearError: mockClearError,
      loading: false,
      error: null,
    });
    jest.clearAllMocks();
  });

  it('renders loading state initially', async () => {
    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      getEventEnrollments: mockGetEventEnrollments,
      clearError: mockClearError,
      loading: true,
      error: null,
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    expect(screen.getByText('Carregando inscritos...')).toBeInTheDocument();
    expect(screen.getByText('Lista de Inscritos')).toBeInTheDocument();
  });

  it('renders error state when there is an error', () => {
    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      getEventEnrollments: mockGetEventEnrollments,
      clearError: mockClearError,
      loading: false,
      error: { message: 'Erro ao carregar inscritos', error: 'NETWORK_ERROR' },
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    expect(screen.getByText('❌')).toBeInTheDocument();
    expect(screen.getByText('Erro ao carregar inscritos')).toBeInTheDocument();
  });

  it('renders unauthorized error with specific message', () => {
    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      getEventEnrollments: mockGetEventEnrollments,
      clearError: mockClearError,
      loading: false,
      error: { message: 'Acesso negado', error: 'UNAUTHORIZED_ORGANIZER' },
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    expect(screen.getByText('Acesso negado')).toBeInTheDocument();
    expect(screen.getByText('Apenas o organizador do evento pode ver a lista de inscritos.')).toBeInTheDocument();
  });

  it('renders empty state when no enrollments', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: [],
        total: 0,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getByText('👥')).toBeInTheDocument();
      expect(screen.getByText('Nenhum inscrito ainda')).toBeInTheDocument();
    });
  });

  it('renders enrollments list successfully', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: mockEnrollments,
        total: 2,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getByText('Lista de Inscritos (2)')).toBeInTheDocument();
      expect(screen.getAllByText('João Silva')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Maria Santos')[0]).toBeInTheDocument();
      expect(screen.getByText('joao@exemplo.com')).toBeInTheDocument();
      expect(screen.getByText('maria@exemplo.com')).toBeInTheDocument();
    });
  });

  it('shows correct check-in status indicators', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: mockEnrollments,
        total: 2,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getAllByText('✓ Presente')[0]).toBeInTheDocument();
      expect(screen.getAllByText('○ Ausente')[0]).toBeInTheDocument();
    });
  });

  it('handles search functionality', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: mockEnrollments,
        total: 2,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getAllByText('João Silva')[0]).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Buscar por nome ou email...');
    fireEvent.change(searchInput, { target: { value: 'João' } });

    // Wait for debounced search
    await waitFor(() => {
      expect(mockGetEventEnrollments).toHaveBeenCalledWith('test-event-id', 'João', 1, 20);
    }, { timeout: 400 });
  });

  it('shows search empty state when no results', async () => {
    mockGetEventEnrollments
      .mockResolvedValueOnce({
        success: true,
        message: 'Lista recuperada com sucesso',
        data: { enrollments: mockEnrollments, total: 2, page: 1, limit: 20 },
        timestamp: '2025-09-04T15:00:00Z'
      })
      .mockResolvedValueOnce({
        success: true,
        message: 'Lista recuperada com sucesso',
        data: { enrollments: [], total: 0, page: 1, limit: 20 },
        timestamp: '2025-09-04T15:00:00Z'
      });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getAllByText('João Silva')[0]).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Buscar por nome ou email...');
    fireEvent.change(searchInput, { target: { value: 'NonExistent' } });

    await waitFor(() => {
      expect(screen.getByText('Nenhum inscrito encontrado')).toBeInTheDocument();
      expect(screen.getByText('Tente buscar com outros termos.')).toBeInTheDocument();
    });
  });

  it('handles pagination', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: mockEnrollments,
        total: 30, // More than one page
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(screen.getByText('Lista de Inscritos (30)')).toBeInTheDocument();
    });

    // Initial call should be made
    expect(mockGetEventEnrollments).toHaveBeenCalledWith('test-event-id', undefined, 1, 20);
  });

  it('calls getEventEnrollments on component mount', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: [],
        total: 0,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      expect(mockGetEventEnrollments).toHaveBeenCalledWith('test-event-id', undefined, 1, 20);
    });
  });

  it('formats dates correctly in Portuguese', async () => {
    mockGetEventEnrollments.mockResolvedValue({
      success: true,
      message: 'Lista recuperada com sucesso',
      data: {
        enrollments: mockEnrollments,
        total: 2,
        page: 1,
        limit: 20
      },
      timestamp: '2025-09-04T15:00:00Z'
    });

    render(<EnrollmentsList eventId="test-event-id" />);
    
    await waitFor(() => {
      // Check if date is formatted correctly (might vary based on locale)
      expect(screen.getAllByText(/04/)[0]).toBeInTheDocument(); // Day
      expect(screen.getAllByText(/set/)[0]).toBeInTheDocument(); // September abbreviated
    });
  });
});