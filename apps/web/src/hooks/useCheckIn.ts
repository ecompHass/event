'use client';

import { useState } from 'react';
import { CheckInRequest, CheckInResponse } from '@event-platform/shared-types';

interface UseCheckInReturn {
  processCheckIn: (eventId: string, qrCodeData: string) => Promise<CheckInResponse>;
  isLoading: boolean;
  error: string | null;
  result: CheckInResponse | null;
  clearResult: () => void;
}

export const useCheckIn = (): UseCheckInReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckInResponse | null>(null);

  const processCheckIn = async (eventId: string, qrCodeData: string): Promise<CheckInResponse> => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Get authentication token
      const token = localStorage.getItem('auth_token');
      if (!token) {
        const errorResponse: CheckInResponse = {
          success: false,
          message: 'Token de autenticação não encontrado',
          error: 'NO_AUTH_TOKEN',
          timestamp: new Date().toISOString()
        };
        setResult(errorResponse);
        return errorResponse;
      }

      const requestBody: CheckInRequest = {
        qrCodeData
      };

      const response = await fetch(`/api/events/${eventId}/check-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      const checkInResult: CheckInResponse = await response.json();
      
      setResult(checkInResult);
      
      if (!response.ok) {
        throw new Error(checkInResult.message || 'Erro na requisição');
      }

      return checkInResult;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      
      const errorResponse: CheckInResponse = {
        success: false,
        message: errorMessage,
        error: 'NETWORK_ERROR',
        timestamp: new Date().toISOString()
      };
      
      setResult(errorResponse);
      return errorResponse;
      
    } finally {
      setIsLoading(false);
    }
  };

  const clearResult = () => {
    setResult(null);
    setError(null);
  };

  return {
    processCheckIn,
    isLoading,
    error,
    result,
    clearResult
  };
};