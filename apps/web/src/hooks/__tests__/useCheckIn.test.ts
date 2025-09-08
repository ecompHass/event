import { renderHook, act } from '@testing-library/react';
import { useCheckIn } from '../useCheckIn';
import { CheckInResponse } from '@event-platform/shared-types';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('useCheckIn', () => {
  const mockEventId = 'event-123';
  const mockQRCodeData = JSON.stringify({
    enrollmentId: 'enrollment-456',
    eventId: mockEventId,
    userId: 'user-789',
    generatedAt: '2025-09-05T15:30:00.000Z',
    signature: 'valid-signature',
  });
  const mockAuthToken = 'mock-jwt-token';

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(mockAuthToken);
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useCheckIn());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.result).toBe(null);
      expect(typeof result.current.processCheckIn).toBe('function');
      expect(typeof result.current.clearResult).toBe('function');
    });
  });

  describe('processCheckIn', () => {
    describe('Successful Check-in', () => {
      const successResponse: CheckInResponse = {
        success: true,
        message: 'Check-in realizado com sucesso',
        data: {
          enrollmentId: 'enrollment-456',
          userId: 'user-789',
          userName: 'João Silva',
          status: 'success',
          checkedInAt: '2025-09-05T15:30:00.000Z',
        },
        timestamp: '2025-09-05T15:30:00.000Z',
      };

      beforeEach(() => {
        mockFetch.mockResolvedValue({
          ok: true,
          json: () => Promise.resolve(successResponse),
        });
      });

      it('should make correct API call with proper headers and body', async () => {
        const { result } = renderHook(() => useCheckIn());

        await act(async () => {
          await result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(mockFetch).toHaveBeenCalledWith(`/api/events/${mockEventId}/check-in`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${mockAuthToken}`,
          },
          body: JSON.stringify({ qrCodeData: mockQRCodeData }),
        });
      });

      it('should update state correctly during successful processing', async () => {
        const { result } = renderHook(() => useCheckIn());

        const promise = act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        // Should be loading initially
        expect(result.current.isLoading).toBe(true);
        expect(result.current.error).toBe(null);
        expect(result.current.result).toBe(null);

        const response = await promise;

        // Should have result after completion
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(null);
        expect(result.current.result).toEqual(successResponse);
        expect(response).toEqual(successResponse);
      });

      it('should return the response object', async () => {
        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(response).toEqual(successResponse);
      });
    });

    describe('Authentication Errors', () => {
      it('should handle missing auth token', async () => {
        mockLocalStorage.getItem.mockReturnValue(null);

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(mockFetch).not.toHaveBeenCalled();
        expect(response.success).toBe(false);
        expect(response.message).toBe('Token de autenticação não encontrado');
        expect(response.error).toBe('NO_AUTH_TOKEN');
        expect(result.current.result).toEqual(response);
        expect(result.current.isLoading).toBe(false);
      });

      it('should retrieve token from localStorage', async () => {
        const { result } = renderHook(() => useCheckIn());

        mockFetch.mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ success: true, message: 'Success' }),
        });

        await act(async () => {
          await result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(mockLocalStorage.getItem).toHaveBeenCalledWith('auth_token');
      });
    });

    describe('Server Error Responses', () => {
      const errorResponse: CheckInResponse = {
        success: false,
        message: 'QR Code inválido',
        data: {
          enrollmentId: 'enrollment-456',
          userId: 'user-789',
          userName: '',
          status: 'invalid',
          checkedInAt: '2025-09-05T15:30:00.000Z',
        },
        timestamp: '2025-09-05T15:30:00.000Z',
      };

      it('should handle 400 Bad Request responses', async () => {
        mockFetch.mockResolvedValue({
          ok: false,
          status: 400,
          json: () => Promise.resolve(errorResponse),
        });

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.result).toEqual(errorResponse);
        expect(result.current.error).toBe(errorResponse.message);
        expect(response).toEqual(errorResponse);
      });

      it('should handle 409 Conflict responses (duplicate)', async () => {
        const duplicateResponse = {
          ...errorResponse,
          message: 'Check-in já foi realizado anteriormente',
          data: {
            ...errorResponse.data!,
            status: 'duplicate' as const,
          },
        };

        mockFetch.mockResolvedValue({
          ok: false,
          status: 409,
          json: () => Promise.resolve(duplicateResponse),
        });

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.result).toEqual(duplicateResponse);
        expect(response).toEqual(duplicateResponse);
      });

      it('should handle 500 Internal Server Error responses', async () => {
        const serverErrorResponse = {
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
          timestamp: '2025-09-05T15:30:00.000Z',
        };

        mockFetch.mockResolvedValue({
          ok: false,
          status: 500,
          json: () => Promise.resolve(serverErrorResponse),
        });

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.result).toEqual(serverErrorResponse);
        expect(response).toEqual(serverErrorResponse);
      });
    });

    describe('Network Errors', () => {
      it('should handle fetch network errors', async () => {
        const networkError = new Error('Network error');
        mockFetch.mockRejectedValue(networkError);

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe('Network error');
        expect(response.success).toBe(false);
        expect(response.message).toBe('Network error');
        expect(response.error).toBe('NETWORK_ERROR');
      });

      it('should handle unknown error types', async () => {
        mockFetch.mockRejectedValue('String error');

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.error).toBe('Erro desconhecido');
        expect(response.message).toBe('Erro desconhecido');
      });

      it('should handle JSON parsing errors', async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          json: () => Promise.reject(new Error('Invalid JSON')),
        });

        const { result } = renderHook(() => useCheckIn());

        const response = await act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.error).toBe('Invalid JSON');
        expect(response.success).toBe(false);
        expect(response.error).toBe('NETWORK_ERROR');
      });
    });

    describe('Loading State Management', () => {
      it('should set loading to true at start and false at end', async () => {
        let resolvePromise: (value: any) => void;
        const delayedPromise = new Promise((resolve) => {
          resolvePromise = resolve;
        });

        mockFetch.mockReturnValue(delayedPromise);

        const { result } = renderHook(() => useCheckIn());

        // Start the request
        const processPromise = act(async () => {
          return result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        // Should be loading
        expect(result.current.isLoading).toBe(true);

        // Resolve the fetch
        resolvePromise!({
          ok: true,
          json: () => Promise.resolve({ success: true }),
        });

        await processPromise;

        // Should no longer be loading
        expect(result.current.isLoading).toBe(false);
      });

      it('should set loading to false even on errors', async () => {
        mockFetch.mockRejectedValue(new Error('Test error'));

        const { result } = renderHook(() => useCheckIn());

        await act(async () => {
          await result.current.processCheckIn(mockEventId, mockQRCodeData);
        });

        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('clearResult', () => {
    it('should clear result and error', async () => {
      const { result } = renderHook(() => useCheckIn());

      // Set up some state
      mockFetch.mockRejectedValue(new Error('Test error'));
      await act(async () => {
        await result.current.processCheckIn(mockEventId, mockQRCodeData);
      });

      expect(result.current.result).not.toBe(null);
      expect(result.current.error).not.toBe(null);

      // Clear the state
      act(() => {
        result.current.clearResult();
      });

      expect(result.current.result).toBe(null);
      expect(result.current.error).toBe(null);
    });

    it('should not affect loading state', async () => {
      const { result } = renderHook(() => useCheckIn());

      act(() => {
        result.current.clearResult();
      });

      expect(result.current.isLoading).toBe(false);
    });
  });
});