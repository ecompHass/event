import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import EventPage from '../page';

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

  it('should show register modal when register button is clicked', async () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    const registerButton = screen.getByText('Participar do Evento');
    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(screen.getByText('Participar do Evento')).toBeInTheDocument();
    });

    expect(screen.getByText('Funcionalidade em Desenvolvimento')).toBeInTheDocument();
    expect(screen.getByText('Fechar')).toBeInTheDocument();
    expect(screen.getByText('Entrar em Contato')).toBeInTheDocument();
  });

  it('should close register modal when close button is clicked', async () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    // Open modal
    const registerButton = screen.getByText('Participar do Evento');
    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(screen.getByText('Funcionalidade em Desenvolvimento')).toBeInTheDocument();
    });

    // Close modal
    const closeButton = screen.getByText('Fechar');
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText('Funcionalidade em Desenvolvimento')).not.toBeInTheDocument();
    });
  });

  it('should close register modal when X button is clicked', async () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    // Open modal
    const registerButton = screen.getByText('Participar do Evento');
    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(screen.getByText('Funcionalidade em Desenvolvimento')).toBeInTheDocument();
    });

    // Close modal using X button
    const xButton = screen.getByText('✕');
    fireEvent.click(xButton);

    await waitFor(() => {
      expect(screen.queryByText('Funcionalidade em Desenvolvimento')).not.toBeInTheDocument();
    });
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

  it('should call router.back when back button is clicked on error page', () => {
    (useParams as jest.Mock).mockReturnValue({});

    render(<EventPage />);

    const backButton = screen.getByText('Voltar');
    fireEvent.click(backButton);

    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('should show alert when contact button is clicked', async () => {
    // Mock window.alert
    const mockAlert = jest.fn();
    global.alert = mockAlert;

    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    // Open modal
    const registerButton = screen.getByText('Participar do Evento');
    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(screen.getByText('Entrar em Contato')).toBeInTheDocument();
    });

    // Click contact button
    const contactButton = screen.getByText('Entrar em Contato');
    fireEvent.click(contactButton);

    expect(mockAlert).toHaveBeenCalledWith('Funcionalidade em desenvolvimento!');
  });

  it('should display header with e-vent brand', () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    expect(screen.getByText('e-vent')).toBeInTheDocument();
  });

  it('should display how to participate section', () => {
    (useParams as jest.Mock).mockReturnValue({
      eventId: '123e4567-e89b-12d3-a456-426614174000'
    });

    render(<EventPage />);

    expect(screen.getByText('Como Participar')).toBeInTheDocument();
    expect(screen.getByText('Clique em "Participar do Evento"')).toBeInTheDocument();
    expect(screen.getByText('Entre em contato')).toBeInTheDocument();
    expect(screen.getByText('Anote na agenda')).toBeInTheDocument();
    expect(screen.getByText('Compartilhe')).toBeInTheDocument();
  });
});