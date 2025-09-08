import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import EnrollButton from '../EnrollButton';
import { useAuth } from '@/hooks/useAuth';
import { useEnrollments } from '@/hooks/useEnrollments';

// Mock do Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock dos hooks
jest.mock('@/hooks/useAuth');
jest.mock('@/hooks/useEnrollments');

const mockPush = jest.fn();
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseEnrollments = useEnrollments as jest.MockedFunction<typeof useEnrollments>;

describe('EnrollButton', () => {
  const defaultProps = {
    eventId: '550e8400-e29b-41d4-a716-446655440001',
    eventName: 'Evento Teste'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseRouter.mockReturnValue({
      push: mockPush,
    } as any);

    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn(),
      getStoredUser: jest.fn(),
    } as any);

    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      loading: false,
      error: null,
      clearError: jest.fn(),
    } as any);
  });

  it('deve renderizar botão de inscrição para usuário autenticado', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    render(<EnrollButton {...defaultProps} />);

    expect(screen.getByText(/Inscrever-se em Evento Teste/)).toBeInTheDocument();
    expect(screen.getByText(/Gratuito!/)).toBeInTheDocument();
    expect(screen.getByText(/Sem taxas de inscrição/)).toBeInTheDocument();
  });

  it('deve redirecionar para login quando usuário não autenticado', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue(null),
      getStoredUser: jest.fn().mockReturnValue(null),
    } as any);

    render(<EnrollButton {...defaultProps} />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockPush).toHaveBeenCalledWith(
      `/login?redirect=/eventos/${defaultProps.eventId}`
    );
  });

  it('deve mostrar estado de carregamento', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      loading: true,
      error: null,
      clearError: jest.fn(),
    } as any);

    render(<EnrollButton {...defaultProps} />);

    expect(screen.getByText('Inscrevendo...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('deve fazer inscrição e redirecionar para confirmação', async () => {
    const mockEnrollInEvent = jest.fn().mockResolvedValue({
      success: true,
      data: { id: 'enrollment123' }
    });

    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    mockUseEnrollments.mockReturnValue({
      enrollInEvent: mockEnrollInEvent,
      loading: false,
      error: null,
      clearError: jest.fn(),
    } as any);

    render(<EnrollButton {...defaultProps} />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockEnrollInEvent).toHaveBeenCalledWith(defaultProps.eventId);

    // Simular sucesso
    await waitFor(() => {
      expect(screen.getByText('✅ Inscrito com sucesso!')).toBeInTheDocument();
    });
  });

  it('deve mostrar estado de usuário já inscrito', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      loading: false,
      error: { message: 'Usuário já está inscrito', error: 'ALREADY_ENROLLED' },
      clearError: jest.fn(),
    } as any);

    render(<EnrollButton {...defaultProps} />);

    expect(screen.getByText('✅ Já inscrito')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('deve mostrar erro e botão de tentar novamente', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    mockUseEnrollments.mockReturnValue({
      enrollInEvent: jest.fn(),
      loading: false,
      error: { message: 'Erro de conexão', error: 'CONNECTION_ERROR' },
      clearError: jest.fn(),
    } as any);

    render(<EnrollButton {...defaultProps} />);

    expect(screen.getByText('Tentar novamente')).toBeInTheDocument();
    expect(screen.getByText('Erro de conexão')).toBeInTheDocument();
  });

  it('deve funcionar sem nome do evento', () => {
    mockUseAuth.mockReturnValue({
      getStoredToken: jest.fn().mockReturnValue('valid-token'),
      getStoredUser: jest.fn().mockReturnValue({ id: 'user123' }),
    } as any);

    render(<EnrollButton eventId={defaultProps.eventId} />);

    expect(screen.getByText('Inscrever-se')).toBeInTheDocument();
  });
});