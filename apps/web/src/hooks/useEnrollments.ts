import { useState } from 'react';
import { CreateEnrollmentResponse, GetEnrollmentsResponse } from '@event-platform/shared-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface EnrollmentError {
  message: string;
  error?: string;
}

export const useEnrollments = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<EnrollmentError | null>(null);

  const enrollInEvent = async (eventId: string): Promise<CreateEnrollmentResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      
      console.log('Tentando inscrição no evento:', { eventId, hasToken: !!token });
      
      if (!token) {
        console.error('Token não encontrado');
        setError({ message: 'Usuário não autenticado' });
        return null;
      }

      const response = await fetch(`${API_URL}/api/events/${eventId}/enrollments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Response status:', response.status);

      const data: CreateEnrollmentResponse = await response.json();
      
      console.log('Response data:', data);

      if (!response.ok) {
        console.error('Erro na inscrição:', data);
        setError({
          message: data.message || 'Erro ao fazer inscrição',
          error: data.error
        });
        return null;
      }

      console.log('Inscrição realizada com sucesso:', data);
      return data;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError({ message: `Erro de conexão: ${errorMessage}` });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getEventEnrollments = async (
    eventId: string,
    searchTerm?: string,
    page?: number,
    limit?: number
  ): Promise<GetEnrollmentsResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError({ message: 'Usuário não autenticado' });
        return null;
      }

      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (page) queryParams.append('page', page.toString());
      if (limit) queryParams.append('limit', limit.toString());

      const response = await fetch(`${API_URL}/api/events/${eventId}/enrollments?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data: GetEnrollmentsResponse = await response.json();

      if (!response.ok) {
        setError({
          message: data.message || 'Erro ao buscar inscritos',
          error: data.error
        });
        return null;
      }

      return data;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError({ message: `Erro de conexão: ${errorMessage}` });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    enrollInEvent,
    getEventEnrollments,
    clearError,
    loading,
    error,
  };
};