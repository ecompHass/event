import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import EventPage from './page';

// Mock do Next.js navigation
jest.mock('next/navigation', () => ({
  useParams: jest.fn(),
  useRouter: jest.fn(),
}));

// Mock do componente EventDetails
jest.mock('@/components/events/EventDetails', () => {
  return function MockEventDetails({ eventId, onRegisterClick }: any) {
    return (
      <div data-testid="event-details">
        <div>Event ID: {eventId}</div>
        <button onClick={onRegisterClick}>Participar do Evento</button>
      </div>
    );
  };
});

const mockPush = jest.fn();
const mockBack = jest.fn();

describe('EventPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      back: mockBack,
    });
  });

  it('should display event not found when eventId is missing', () => {
    (useParams as jest.Mock).mockReturnValue({});

    render(<EventPage />);

    expect(screen.getByText('Evento não encontrado')).toBeInTheDocument();
    expect(screen.getByText('O ID do evento não foi fornecido ou é inválido.')).toBeInTheDocument();
    expect(screen.getByText('Voltar')).toBeInTheDocument();
  });

  it('should display event details when eventId is provided', () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    expect(screen.getByTestId('event-details')).toBeInTheDocument();
    expect(screen.getByText('Event ID: 123e4567-e89b-12d3-a456-426614174000')).toBeInTheDocument();
    expect(screen.getByText('Como Participar')).toBeInTheDocument();
  });

  it('should call router.back when back button is clicked', () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    const backButton = screen.getByText('Voltar');
    fireEvent.click(backButton);

    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('should display header with e-vent brand', () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    expect(screen.getByText('e-vent')).toBeInTheDocument();
  });
});