import { useState } from 'react';
import { CreateUserRequest, LoginRequest, ApiResponse, LoginResponse } from '@event-platform/shared-types';
import { useUser } from '@/contexts/UserContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface AuthError {
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const userContext = useUser();

  const register = async (userData: CreateUserRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        return true;
      } else {
        setError({
          message: data.message,
          errors: (data as any).errors || []
        });
        return false;
      }
    } catch (err) {
      setError({
        message: 'Erro de conexão. Tente novamente.',
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const login = async (loginData: LoginRequest): Promise<LoginResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data: ApiResponse<LoginResponse> = await response.json();

      if (data.success && data.data) {
        // Update user context instead of directly saving to localStorage
        userContext.login(data.data.user, data.data.token);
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
  };

  const logout = () => {
    userContext.logout();
  };

  const getStoredUser = () => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  };

  const getStoredToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  const setToken = (token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  };

  return {
    register,
    login,
    logout,
    getStoredUser,
    getStoredToken,
    setToken,
    loading,
    error,
  };
};