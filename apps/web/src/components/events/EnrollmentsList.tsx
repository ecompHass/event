'use client';

import { useState, useEffect, useCallback } from 'react';
import { useEnrollments } from '@/hooks/useEnrollments';
import { EnrollmentWithUser } from '@event-platform/shared-types';
import QRScanner from '@/components/scanner/QRScanner';
import { useQRScanner } from '@/hooks/useQRScanner';
import Button from '@/components/ui/Button';

interface EnrollmentsListProps {
  eventId: string;
  className?: string;
}

const EnrollmentsList = ({ eventId, className = '' }: EnrollmentsListProps) => {
  const { getEventEnrollments, loading, error } = useEnrollments();
  const [enrollments, setEnrollments] = useState<EnrollmentWithUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const limit = 20;

  // QR Scanner state
  const {
    isActive: scannerActive,
    isScanning,
    lastScanResult,
    error: scannerError,
    startScanner,
    stopScanner,
    handleScanResult,
    handleScanError,
    clearError: clearScannerError,
    clearLastResult
  } = useQRScanner();

  const loadEnrollments = useCallback(async (searchQuery = '', pageNum = 1) => {
    const result = await getEventEnrollments(eventId, searchQuery || undefined, pageNum, limit);
    if (result?.success && result.data) {
      setEnrollments(result.data.enrollments);
      setTotal(result.data.total);
      setHasNextPage((result.data.page || 1) * limit < result.data.total);
    }
  }, [eventId, getEventEnrollments, limit]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        setPage(1);
        loadEnrollments(searchTerm, 1);
      } else if (searchTerm === '') {
        setPage(1);
        loadEnrollments('', 1);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, loadEnrollments]);

  // Handle QR scan result
  const handleQRScan = useCallback((data: string) => {
    console.log('QR Code escaneado:', data);
    // TODO: Integrar com História 3.3 para validar inscrição
    // Por enquanto, apenas exibe resultado do scan
    handleScanResult(data);
    
    // Auto-fechar scanner após 2 segundos para mostrar o resultado
    setTimeout(() => {
      stopScanner();
    }, 2000);
  }, [handleScanResult, stopScanner]);

  const handleQRError = useCallback((error: Error) => {
    console.error('Erro no scanner QR:', error);
    handleScanError(error);
  }, [handleScanError]);

  const handleStartCheckIn = () => {
    clearLastResult();
    clearScannerError();
    startScanner();
  };

  const handleCloseScanner = () => {
    stopScanner();
    clearLastResult();
    clearScannerError();
  };

  const handleNextPage = () => {
    if (hasNextPage) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadEnrollments(searchTerm, nextPage);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      const prevPage = page - 1;
      setPage(prevPage);
      loadEnrollments(searchTerm, prevPage);
    }
  };

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getCheckInStatus = (checkedIn: boolean) => {
    return checkedIn ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        ✓ Presente
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        ○ Ausente
      </span>
    );
  };

  if (loading && enrollments.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Lista de Inscritos</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Carregando inscritos...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Lista de Inscritos</h3>
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">❌</div>
          <p className="text-gray-600">{error.message}</p>
          {error.error === 'UNAUTHORIZED_ORGANIZER' && (
            <p className="text-sm text-gray-500 mt-2">
              Apenas o organizador do evento pode ver a lista de inscritos.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h3 className="text-lg font-medium text-gray-900">
          Lista de Inscritos ({total})
        </h3>
        
        {/* Check-in Button */}
        <div className="flex flex-col sm:flex-row gap-2">
          {lastScanResult && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3 text-sm">
              <div className="flex items-center text-green-800">
                <span className="mr-2">✓</span>
                <span className="font-medium">QR Code escaneado:</span>
              </div>
              <div className="text-green-700 mt-1 font-mono text-xs break-all">
                {lastScanResult.data}
              </div>
              {lastScanResult.enrollmentId && (
                <div className="text-green-600 text-xs mt-1">
                  ID da Inscrição: {lastScanResult.enrollmentId}
                </div>
              )}
              <button
                onClick={clearLastResult}
                className="text-green-600 hover:text-green-800 text-xs underline mt-1"
              >
                Limpar resultado
              </button>
            </div>
          )}
          
          {scannerError && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm">
              <div className="flex items-center text-red-800">
                <span className="mr-2">⚠️</span>
                <span className="font-medium">Erro no scanner:</span>
              </div>
              <div className="text-red-700 mt-1">
                {scannerError}
              </div>
              <button
                onClick={clearScannerError}
                className="text-red-600 hover:text-red-800 text-xs underline mt-1"
              >
                Limpar erro
              </button>
            </div>
          )}
          
          <Button
            onClick={handleStartCheckIn}
            disabled={scannerActive || total === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Escaneando...
              </span>
            ) : (
              <span className="flex items-center">
                📱 Iniciar Check-in
              </span>
            )}
          </Button>
        </div>
      </div>
      
      {/* Search Input */}
      <div className="mb-6">
        <label htmlFor="search" className="sr-only">
          Buscar participantes
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">🔍</span>
          </div>
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Buscar por nome ou email..."
          />
        </div>
      </div>

      {/* Enrollments List */}
      {total === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">👥</div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'Nenhum inscrito encontrado' : 'Nenhum inscrito ainda'}
          </h4>
          <p className="text-gray-600">
            {searchTerm 
              ? 'Tente buscar com outros termos.' 
              : 'Os inscritos aparecerão aqui quando se inscreverem no evento.'
            }
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Participante
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data de Inscrição
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status Check-in
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {enrollments.map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">
                          {enrollment.userName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900">{enrollment.userEmail}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-500 text-sm">
                          {formatDate(enrollment.enrolledAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getCheckInStatus(enrollment.checkedIn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {enrollments.map((enrollment) => (
              <div 
                key={enrollment.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">
                    {enrollment.userName}
                  </h4>
                  {getCheckInStatus(enrollment.checkedIn)}
                </div>
                <p className="text-sm text-gray-600 mb-1">
                  📧 {enrollment.userEmail}
                </p>
                <p className="text-sm text-gray-500">
                  📅 Inscrito em {formatDate(enrollment.enrolledAt)}
                </p>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {total > limit && (
            <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6 mt-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={handlePrevPage}
                  disabled={page === 1 || loading}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={!hasNextPage || loading}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Próximo
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Mostrando{' '}
                    <span className="font-medium">{(page - 1) * limit + 1}</span>
                    {' '}até{' '}
                    <span className="font-medium">
                      {Math.min(page * limit, total)}
                    </span>
                    {' '}de{' '}
                    <span className="font-medium">{total}</span>
                    {' '}inscritos
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Paginação">
                    <button
                      onClick={handlePrevPage}
                      disabled={page === 1 || loading}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Anterior</span>
                      ←
                    </button>
                    <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                      Página {page}
                    </span>
                    <button
                      onClick={handleNextPage}
                      disabled={!hasNextPage || loading}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Próximo</span>
                      →
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      
      {/* QR Scanner Modal */}
      <QRScanner
        onScan={handleQRScan}
        onError={handleQRError}
        isActive={scannerActive}
        onClose={handleCloseScanner}
      />
    </div>
  );
};

export default EnrollmentsList;