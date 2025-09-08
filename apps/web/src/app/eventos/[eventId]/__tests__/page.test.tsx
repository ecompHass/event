import { render, screen } from '@testing-library/react';
import { useParams } from 'next/navigation';
import EventDetailsPage from '../page';

// Mock do Next.js
jest.mock('next/navigation', () => ({
  useParams: jest.fn(),
}));

// Mock dos componentes
jest.mock('@/components/events/EventDetails', () => {
  return function MockEventDetails({ eventId }: { eventId: string }) {
    return <div data-testid="event-details">Event Details for {eventId}</div>;
  };
});

jest.mock('@/components/events/EnrollButton', () => {
  return function MockEnrollButton({ eventId }: { eventId: string }) {
    return <button data-testid="enroll-button">Enroll in {eventId}</button>;
  };
});

const mockUseParams = useParams as jest.MockedFunction<typeof useParams>;

describe('EventDetailsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar página de detalhes do evento com botão de inscrição', () => {
    const eventId = '550e8400-e29b-41d4-a716-446655440001';
    
    mockUseParams.mockReturnValue({
      eventId
    });

    render(<EventDetailsPage />);

    // Verificar se os componentes são renderizados
    expect(screen.getByTestId('event-details')).toBeInTheDocument();
    expect(screen.getByTestId('enroll-button')).toBeInTheDocument();

    // Verificar conteúdo esperado
    expect(screen.getByText(`Event Details for ${eventId}`)).toBeInTheDocument();
    expect(screen.getByText(`Enroll in ${eventId}`)).toBeInTheDocument();

    // Verificar elementos da página
    expect(screen.getByText('Inscreva-se agora!')).toBeInTheDocument();
    expect(screen.getByText('← Voltar para lista de eventos')).toBeInTheDocument();
  });

  it('deve mostrar erro quando eventId não é fornecido', () => {
    mockUseParams.mockReturnValue({});

    render(<EventDetailsPage />);

    expect(screen.getByText('Erro')).toBeInTheDocument();
    expect(screen.getByText('ID do evento não foi fornecido.')).toBeInTheDocument();
    
    // Não deve renderizar os componentes principais
    expect(screen.queryByTestId('event-details')).not.toBeInTheDocument();
    expect(screen.queryByTestId('enroll-button')).not.toBeInTheDocument();
  });

  it('deve mostrar erro quando eventId é string vazia', () => {
    mockUseParams.mockReturnValue({
      eventId: ''
    });

    render(<EventDetailsPage />);

    expect(screen.getByText('Erro')).toBeInTheDocument();
    expect(screen.getByText('ID do evento não foi fornecido.')).toBeInTheDocument();
  });

  it('deve passar eventId correto para os componentes', () => {
    const eventId = '550e8400-e29b-41d4-a716-446655440001';
    
    mockUseParams.mockReturnValue({
      eventId
    });

    render(<EventDetailsPage />);

    // Verificar que os IDs são passados corretamente
    expect(screen.getByText(`Event Details for ${eventId}`)).toBeInTheDocument();
    expect(screen.getByText(`Enroll in ${eventId}`)).toBeInTheDocument();
  });

  it('deve ter layout responsivo apropriado', () => {
    const eventId = '550e8400-e29b-41d4-a716-446655440001';
    
    mockUseParams.mockReturnValue({
      eventId
    });

    const { container } = render(<EventDetailsPage />);

    // Verificar classes de responsividade básicas
    expect(container.querySelector('.min-h-screen')).toBeInTheDocument();
    expect(container.querySelector('.max-w-4xl')).toBeInTheDocument();
    expect(container.querySelector('.mx-auto')).toBeInTheDocument();
    
    // Verificar se a seção de inscrição existe
    expect(screen.getByText('Inscreva-se agora!')).toBeInTheDocument();
  });
});