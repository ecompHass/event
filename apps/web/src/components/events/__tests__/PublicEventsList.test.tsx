import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import PublicEventsList from '../PublicEventsList';
import { useEvents } from '@/hooks/useEvents';

// Mock do Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock do hook useEvents
jest.mock('@/hooks/useEvents');
const mockUseEvents = useEvents as jest.MockedFunction<typeof useEvents>;

const mockPush = jest.fn();

describe('PublicEventsList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('should display loading state', () => {
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: jest.fn(),
      loading: true,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    expect(screen.getByText('Eventos Próximos')).toBeInTheDocument();
    expect(document.querySelectorAll('.animate-pulse')).toHaveLength(6); // Default limit
  });

  it('should display error state', () => {
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: jest.fn(),
      loading: false,
      error: { message: 'Erro ao carregar eventos' },
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    expect(screen.getByText('Erro ao carregar eventos')).toBeInTheDocument();
    expect(screen.getByText('Tentar novamente')).toBeInTheDocument();
  });

  it('should display empty state when no events', async () => {
    const mockGetAllPublicEvents = jest.fn().mockResolvedValue([]);
    
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: mockGetAllPublicEvents,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    await waitFor(() => {
      expect(screen.getByText('Nenhum evento disponível no momento')).toBeInTheDocument();
    });
  });

  it('should display events correctly', async () => {
    const mockEvents = [
      {
        id: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Culto de Jovens',
        date: new Date('2025-01-15T19:00:00.000Z'),
        location: 'Igreja Central - São Paulo',
        description: 'Um culto especial para jovens',
        organizerId: '456e7890-e89b-12d3-a456-426614174001',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174002',
        name: 'Conferência de Missões',
        date: new Date('2025-02-20T14:00:00.000Z'),
        location: 'Centro de Convenções - Rio de Janeiro',
        description: 'Conferência anual sobre missões',
        organizerId: '456e7890-e89b-12d3-a456-426614174002',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    const mockGetAllPublicEvents = jest.fn().mockResolvedValue(mockEvents);
    
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: mockGetAllPublicEvents,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    await waitFor(() => {
      expect(screen.getByText('Culto de Jovens')).toBeInTheDocument();
    });

    expect(screen.getByText('Conferência de Missões')).toBeInTheDocument();
    expect(screen.getByText('Igreja Central - São Paulo')).toBeInTheDocument();
    expect(screen.getByText('Centro de Convenções - Rio de Janeiro')).toBeInTheDocument();
    expect(screen.getAllByText('Gratuito')).toHaveLength(2);
    expect(screen.getAllByText('Ver detalhes →')).toHaveLength(2);
  });

  it('should navigate to event page when event is clicked', async () => {
    const mockEvents = [
      {
        id: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Culto de Jovens',
        date: new Date('2025-01-15T19:00:00.000Z'),
        location: 'Igreja Central',
        description: 'Um culto especial',
        organizerId: '456e7890-e89b-12d3-a456-426614174001',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    const mockGetAllPublicEvents = jest.fn().mockResolvedValue(mockEvents);
    
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: mockGetAllPublicEvents,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    await waitFor(() => {
      expect(screen.getByText('Culto de Jovens')).toBeInTheDocument();
    });

    const eventCard = screen.getByText('Culto de Jovens').closest('div');
    fireEvent.click(eventCard!);

    expect(mockPush).toHaveBeenCalledWith('/eventos/123e4567-e89b-12d3-a456-426614174001');
  });

  it('should navigate to events list when "Ver todos" is clicked', async () => {
    const mockGetAllPublicEvents = jest.fn().mockResolvedValue([
      {
        id: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Culto de Jovens',
        date: new Date('2025-01-15T19:00:00.000Z'),
        location: 'Igreja Central',
        description: 'Um culto especial',
        organizerId: '456e7890-e89b-12d3-a456-426614174001',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]);
    
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: mockGetAllPublicEvents,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    await waitFor(() => {
      expect(screen.getByText('Ver todos')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Ver todos'));

    expect(mockPush).toHaveBeenCalledWith('/eventos');
  });

  it('should respect limit parameter', async () => {
    const mockEvents = [...Array(10)].map((_, index) => ({
      id: `event-${index}`,
      name: `Evento ${index + 1}`,
      date: new Date('2025-01-15T19:00:00.000Z'),
      location: 'Local',
      description: 'Descrição',
      organizerId: `organizer-${index}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const mockGetAllPublicEvents = jest.fn().mockResolvedValue(mockEvents);
    
    mockUseEvents.mockReturnValue({
      getAllPublicEvents: mockGetAllPublicEvents,
      loading: false,
      error: null,
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList limit={3} />);

    await waitFor(() => {
      expect(screen.getByText('Evento 1')).toBeInTheDocument();
    });

    expect(screen.getByText('Evento 2')).toBeInTheDocument();
    expect(screen.getByText('Evento 3')).toBeInTheDocument();
    expect(screen.queryByText('Evento 4')).not.toBeInTheDocument();
  });

  it('should reload page when retry button is clicked', () => {
    const mockReload = jest.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: mockReload },
      writable: true,
    });

    mockUseEvents.mockReturnValue({
      getAllPublicEvents: jest.fn(),
      loading: false,
      error: { message: 'Erro de conexão' },
      createEvent: jest.fn(),
      getMyEvents: jest.fn(),
      getEventById: jest.fn(),
      clearError: jest.fn(),
    });

    render(<PublicEventsList />);

    fireEvent.click(screen.getByText('Tentar novamente'));

    expect(mockReload).toHaveBeenCalledTimes(1);
  });
});