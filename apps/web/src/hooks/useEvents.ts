import { useState, useCallback } from 'react';
import { CreateEventRequest, CreateEventResponse, Event, ApiResponse } from '@event-platform/shared-types';
import { useAuthenticatedFetch } from '@/hooks/useAuthenticatedFetch';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Dados mock centralizados para evitar inconsistências
const getMockEvents = (): Event[] => [
  {
    id: '123e4567-e89b-12d3-a456-426614174001',
    name: 'Culto de Jovens',
    date: new Date('2025-01-15T19:00:00.000Z'),
    location: 'Igreja Central - São Paulo',
    description: 'Um culto especial para os jovens da igreja com música, mensagem inspiradora e confraternização.\n\nVenha fazer parte desta noite especial onde celebramos a fé e compartilhamos experiências que fortalecem nossa caminhada cristã.',
    organizerId: '456e7890-e89b-12d3-a456-426614174001',
    createdAt: new Date('2024-12-01T10:00:00.000Z'),
    updatedAt: new Date('2024-12-01T10:00:00.000Z'),
  },
  {
    id: '123e4567-e89b-12d3-a456-426614174002',
    name: 'Conferência de Missões',
    date: new Date('2025-02-20T14:00:00.000Z'),
    location: 'Centro de Convenções - Rio de Janeiro',
    description: 'Conferência anual sobre missões com palestrantes nacionais e internacionais.\n\nTrês dias intensivos de palestras, workshops e momentos de oração focados no chamado missionário.',
    organizerId: '456e7890-e89b-12d3-a456-426614174002',
    createdAt: new Date('2024-12-01T11:00:00.000Z'),
    updatedAt: new Date('2024-12-01T11:00:00.000Z'),
  },
  {
    id: '123e4567-e89b-12d3-a456-426614174003',
    name: 'Retiro de Casais',
    date: new Date('2025-03-10T18:00:00.000Z'),
    location: 'Hotel Fazenda - Campos do Jordão',
    description: 'Um fim de semana especial para fortalecer os relacionamentos matrimoniais.\n\nIncluindo palestras sobre comunicação, momentos de reflexão e atividades recreativas para casais.',
    organizerId: '456e7890-e89b-12d3-a456-426614174003',
    createdAt: new Date('2024-12-01T12:00:00.000Z'),
    updatedAt: new Date('2024-12-01T12:00:00.000Z'),
  }
];

interface EventError {
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export const useEvents = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<EventError | null>(null);
  const { authenticatedFetch } = useAuthenticatedFetch();

  const getAuthToken = useCallback(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }, []);

  const createEvent = useCallback(async (eventData: CreateEventRequest): Promise<Event | null> => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) {
        setError({
          message: 'Token de autenticação não encontrado. Faça login novamente.'
        });
        return null;
      }

      const response = await authenticatedFetch('/api/events', {
        method: 'POST',
        body: JSON.stringify(eventData),
      });

      if (response.status === 401 || response.status === 403) {
        setError({
          message: 'Sessão expirada. Faça login novamente.'
        });
        return null;
      }

      const data: CreateEventResponse = await response.json();

      if (data.success && data.data) {
        return data.data;
      } else {
        setError({
          message: data.message,
          errors: (data as any).errors || []
        });
        return null;
      }
    } catch (err) {
      setError({
        message: 'Erro de conexão. Tente novamente.',
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [getAuthToken, authenticatedFetch]);

  const getMyEvents = useCallback(async (): Promise<Event[] | null> => {
    setLoading(true);
    setError(null);

    try {
      // Por enquanto, simular eventos do organizador
      await new Promise(resolve => setTimeout(resolve, 400)); // Simular loading
      
      // Para organizadores, mostrar apenas os primeiros 2 eventos
      const mockMyEvents = getMockEvents().slice(0, 2);
      
      return mockMyEvents;

      // TODO: Quando o backend estiver pronto, usar esta lógica:
      /*
      const token = getAuthToken();
      if (!token) {
        setError({
          message: 'Token de autenticação não encontrado. Faça login novamente.'
        });
        return null;
      }

      const response = await authenticatedFetch('/api/events/my', {
        method: 'GET'
      });

      // Handle 401/403 auth errors - these are automatically handled by authenticatedFetch
      if (response.status === 401 || response.status === 403) {
        setError({
          message: 'Sessão expirada. Faça login novamente.'
        });
        return null;
      }

      const data: ApiResponse<Event[]> = await response.json();

      if (data.success && data.data) {
        return data.data;
      } else {
        setError({
          message: data.message,
          errors: (data as any).errors || []
        });
        return null;
      }
      */
    } catch (err) {
      setError({
        message: 'Erro de conexão. Tente novamente.',
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getEventById = useCallback(async (eventId: string): Promise<Event | null> => {
    setLoading(true);
    setError(null);

    try {
      // Por enquanto, procurar nos eventos mock
      await new Promise(resolve => setTimeout(resolve, 300)); // Simular loading
      
      const mockEvents = getMockEvents();
      const event = mockEvents.find(e => e.id === eventId);
      
      if (event) {
        return event;
      } else {
        setError({
          message: 'Evento não encontrado',
        });
        return null;
      }

      // TODO: Quando o backend estiver pronto, usar esta lógica:
      /*
      const response = await fetch(`${API_URL}/api/events/${eventId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data: ApiResponse<Event> = await response.json();

      if (data.success && data.data) {
        return data.data;
      } else {
        setError({
          message: data.message,
          errors: (data as any).errors || []
        });
        return null;
      }
      */
    } catch (err) {
      setError({
        message: 'Erro de conexão. Tente novamente.',
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAllPublicEvents = async (): Promise<Event[] | null> => {
    setLoading(true);
    setError(null);

    try {
      // Por enquanto, vamos simular alguns eventos públicos
      // No futuro, isso será um endpoint real da API
      await new Promise(resolve => setTimeout(resolve, 500)); // Simular loading
      
      return getMockEvents();
    } catch (err) {
      setError({
        message: 'Erro ao carregar eventos. Tente novamente.',
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createEvent,
    getMyEvents,
    getEventById,
    getAllPublicEvents,
    clearError: () => setError(null)
  };
};