import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import ConfirmationPage from '../page';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';

// Mock do Next.js
jest.mock('next/navigation', () => ({
  useParams: jest.fn(),
  useRouter: jest.fn(),
}));

// Mock dos hooks
jest.mock('@/hooks/useEvents');
jest.mock('@/hooks/useAuth');

const mockPush = jest.fn();
const mockUseParams = useParams as jest.MockedFunction<typeof useParams>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseEvents = useEvents as jest.MockedFunction<typeof useEvents>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('ConfirmationPage', () => {
  const mockEvent = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Evento Teste',
    date: new Date('2025-12-25T10:00:00Z'),
    location: 'São Paulo, SP',
    description: 'Descrição do evento',
    organizerId: 'organizer123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockUser = {
    id: 'user123',
    name: 'João Silva',
    email: 'joao@exemplo.com'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseParams.mockReturnValue({
      eventId: '550e8400-e29b-41d4-a716-446655440001'
    });

    mockUseRouter.mockReturnValue({
      push: mockPush,
    } as any);

    mockUseEvents.mockReturnValue({
      getEventById: jest.fn().mockResolvedValue(mockEvent),
      loading: false,
    } as any);

    mockUseAuth.mockReturnValue({
      getStoredUser: jest.fn().mockReturnValue(mockUser),
    } as any);
  });

  it('deve renderizar página de confirmação com sucesso', async () => {
    render(<ConfirmationPage />);

    // Aguardar carregamento do evento
    await waitFor(() => {
      expect(screen.getByText('Inscrição Confirmada!')).toBeInTheDocument();
    });

    // Verificar elementos principais
    expect(screen.getByText(/Parabéns! Sua inscrição foi realizada com sucesso/)).toBeInTheDocument();

    // Aguardar dados do evento
    await waitFor(() => {
      expect(screen.getByText(mockEvent.name)).toBeInTheDocument();
      expect(screen.getByText(mockEvent.location)).toBeInTheDocument();
    });

    // Verificar dados do usuário
    expect(screen.getByText(mockUser.name)).toBeInTheDocument();
    expect(screen.getByText(mockUser.email)).toBeInTheDocument();

    // Verificar informações sobre taxa
    expect(screen.getByText(/Sem Taxa de Serviço/)).toBeInTheDocument();
    expect(screen.getByText(/totalmente gratuita/)).toBeInTheDocument();

    // Verificar próximos passos
    expect(screen.getByText(/QR Code de entrada/)).toBeInTheDocument();
  });

  it('deve mostrar estado de carregamento', () => {
    mockUseEvents.mockReturnValue({
      getEventById: jest.fn(),
      loading: true,
    } as any);

    render(<ConfirmationPage />);

    expect(screen.getByText('Carregando confirmação...')).toBeInTheDocument();
    
    // Verificar se há um spinner de loading
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('deve mostrar erro quando eventId não é fornecido', () => {
    mockUseParams.mockReturnValue({});

    render(<ConfirmationPage />);

    expect(screen.getByText('Erro')).toBeInTheDocument();
    expect(screen.getByText('ID do evento não foi fornecido.')).toBeInTheDocument();
  });

  it('deve navegar para outros eventos ao clicar no botão', async () => {
    render(<ConfirmationPage />);

    // Aguardar o componente carregar completamente
    await waitFor(() => {
      expect(screen.getByText('Inscrição Confirmada!')).toBeInTheDocument();
    });

    const verOutrosEventosButton = screen.getByText('Ver Outros Eventos');
    fireEvent.click(verOutrosEventosButton);

    expect(mockPush).toHaveBeenCalledWith('/eventos');
  });

  it('deve navegar para dashboard ao clicar no botão', async () => {
    render(<ConfirmationPage />);

    // Aguardar o componente carregar completamente
    await waitFor(() => {
      expect(screen.getByText('Inscrição Confirmada!')).toBeInTheDocument();
    });

    const dashboardButton = screen.getByText('Ir para Dashboard');
    fireEvent.click(dashboardButton);

    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });

  it('deve navegar de volta para detalhes do evento', async () => {
    render(<ConfirmationPage />);

    // Aguardar o componente carregar completamente
    await waitFor(() => {
      expect(screen.getByText('Inscrição Confirmada!')).toBeInTheDocument();
    });

    const voltarButton = screen.getByText(/Voltar para detalhes do evento/);
    fireEvent.click(voltarButton);

    expect(mockPush).toHaveBeenCalledWith(`/eventos/${mockEvent.id}`);
  });

  it('deve formatar data corretamente', async () => {
    render(<ConfirmationPage />);

    await waitFor(() => {
      // Verificar se a data está formatada em português
      expect(screen.getByText(/dezembro/)).toBeInTheDocument(); // ou qualquer formato de data brasileira
    });
  });
});