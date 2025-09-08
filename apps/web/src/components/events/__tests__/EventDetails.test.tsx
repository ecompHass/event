import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EventDetails from '../EventDetails';
import { useEvents } from '@/hooks/useEvents';

// Mock do hook useEvents
jest.mock('@/hooks/useEvents');
const mockUseEvents = useEvents as jest.MockedFunction<typeof useEvents>;

// Mock do navigator.share
Object.defineProperty(navigator, 'share', {
  value: jest.fn(),
  writable: true,
});

const mockEvent = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  name: 'Culto de Jovens',
  date: new Date('2024-12-25T19:00:00.000Z'),
  location: 'Igreja Central',
  description: 'Um culto especial para os jovens da igreja com música, mensagem inspiradora e confraternização.',
  organizerId: '456e7890-e89b-12d3-a456-426614174001',
  createdAt: new Date('2024-01-01T10:00:00.000Z'),
  updatedAt: new Date('2024-01-01T10:00:00.000Z'),
};

describe('EventDetails Component', () => {
  const defaultProps = {
    eventId: '123e4567-e89b-12d3-a456-426614174000',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should display loading state', () => {
    mockUseEvents.mockReturnValue({
      getEventById: jest.fn(),
      loading: true,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('should display error state', () => {
    mockUseEvents.mockReturnValue({
      getEventById: jest.fn(),
      loading: false,
      error: { message: 'Erro ao carregar evento' },
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    expect(screen.getAllByText('Erro ao carregar evento')).toHaveLength(2);
    expect(screen.getByText('Tentar novamente')).toBeInTheDocument();
  });

  it('should display event not found state', async () => {
    const mockGetEventById = jest.fn().mockResolvedValue(null);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Evento não encontrado')).toBeInTheDocument();
    });

    expect(screen.getByText('O evento que você procura não existe ou não está mais disponível.')).toBeInTheDocument();
  });

  it('should display event details successfully', async () => {
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Culto de Jovens')).toBeInTheDocument();
    });

    // Verificar informações do evento
    expect(screen.getByText('Culto de Jovens')).toBeInTheDocument();
    expect(screen.getByText('Igreja Central')).toBeInTheDocument();
    expect(screen.getByText(/Um culto especial para os jovens/)).toBeInTheDocument();
    
    // Verificar se os ícones estão presentes
    expect(screen.getByText('📅')).toBeInTheDocument();
    expect(screen.getByText('📍')).toBeInTheDocument();
    
    // Verificar botões
    expect(screen.getByText('Participar do Evento')).toBeInTheDocument();
    expect(screen.getByText('Compartilhar')).toBeInTheDocument();
  });

  it('should call onRegisterClick when register button is clicked', async () => {
    const mockOnRegisterClick = jest.fn();
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <EventDetails 
        {...defaultProps} 
        onRegisterClick={mockOnRegisterClick}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Participar do Evento')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Participar do Evento'));

    expect(mockOnRegisterClick).toHaveBeenCalledTimes(1);
  });

  it('should call navigator.share when share button is clicked', async () => {
    const mockShare = jest.fn();
    (navigator.share as jest.Mock) = mockShare;
    
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Compartilhar')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Compartilhar'));

    expect(mockShare).toHaveBeenCalledWith({
      title: 'Culto de Jovens',
      text: 'Confira este evento: Culto de Jovens',
      url: window.location.href,
    });
  });

  it('should load event data on mount', async () => {
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    expect(mockGetEventById).toHaveBeenCalledWith('123e4567-e89b-12d3-a456-426614174000');
  });

  it('should reload page when retry button is clicked', () => {
    const mockReload = jest.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: mockReload },
      writable: true,
    });

    mockUseEvents.mockReturnValue({
      getEventById: jest.fn(),
      loading: false,
      error: { message: 'Erro de conexão' },
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    fireEvent.click(screen.getByText('Tentar novamente'));

    expect(mockReload).toHaveBeenCalledTimes(1);
  });

  it('should format date correctly in Portuguese', async () => {
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    await waitFor(() => {
      // Verificar se a data está formatada corretamente
      expect(screen.getByText(/dezembro/i)).toBeInTheDocument();
    });
  });

  it('should display event ID in footer', async () => {
    const mockGetEventById = jest.fn().mockResolvedValue(mockEvent);
    
    mockUseEvents.mockReturnValue({
      getEventById: mockGetEventById,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getAllPublicEvents: jest.fn(),
      clearError: jest.fn(),
    });

    render(<EventDetails {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('ID do evento: 14174000')).toBeInTheDocument();
    });
  });
});