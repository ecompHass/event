import { useCallback } from 'react';
import { useUser } from '@/contexts/UserContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

export const useAuthenticatedFetch = () => {
  const { logout } = useUser();

  const authenticatedFetch = useCallback(async (
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<Response> => {
    const { skipAuth = false, headers = {}, ...fetchOptions } = options;

    // Prepare headers
    const finalHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Add authorization header if not skipping auth
    if (!skipAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        finalHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    // Make the request
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...fetchOptions,
      headers: finalHeaders,
    });

    // Handle authentication errors globally
    if (response.status === 401 || response.status === 403) {
      // Only logout if we were using auth and got rejected
      if (!skipAuth) {
        logout();
      }
    }

    return response;
  }, [logout]);

  return { authenticatedFetch };
};