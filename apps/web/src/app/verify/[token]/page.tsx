'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function VerifyMagicLinkPage() {
  const router = useRouter();
  const params = useParams();
  const { setToken } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'expired' | 'invalid'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      const token = params.token as string;
      
      if (!token) {
        setStatus('invalid');
        return;
      }

      try {
        const response = await fetch(`/api/auth/verify-magic/${token}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();

        if (response.ok && result.success && result.data?.token) {
          // Salvar token e redirecionar
          setToken(result.data.token);
          setStatus('success');
          
          // Redirecionar após 2 segundos
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } else {
          // Verificar tipo de erro
          if (result.error === 'TOKEN_EXPIRED') {
            setStatus('expired');
          } else if (result.error === 'INVALID_TOKEN' || result.error === 'TOKEN_ALREADY_USED') {
            setStatus('invalid');
          } else {
            setStatus('error');
            setErrorMessage(result.message || 'Erro ao verificar link mágico');
          }
        }
      } catch (error) {
        console.error('Erro ao verificar magic link:', error);
        setStatus('error');
        setErrorMessage('Erro de conexão. Tente novamente.');
      }
    };

    verifyToken();
  }, [params.token, router, setToken]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="animate-spin w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Verificando...
            </h2>
            <p className="text-gray-600">
              Aguarde enquanto validamos seu link de acesso
            </p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Login Realizado!
            </h2>
            <p className="text-gray-600 mb-4">
              Você foi autenticado com sucesso
            </p>
            <p className="text-sm text-gray-500">
              Redirecionando para o dashboard...
            </p>
          </div>
        );

      case 'expired':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Link Expirado
            </h2>
            <p className="text-gray-600 mb-6">
              Este link de acesso já expirou. Os links mágicos são válidos por apenas 15 minutos.
            </p>
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => router.push('/magic-link' as any)}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
              >
                Solicitar novo link
              </button>
              <button
                onClick={() => router.push('/login')}
                className="w-full px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Voltar ao login
              </button>
            </div>
          </div>
        );

      case 'invalid':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Link Inválido
            </h2>
            <p className="text-gray-600 mb-6">
              Este link de acesso é inválido ou já foi usado. Cada link pode ser usado apenas uma vez.
            </p>
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => router.push('/magic-link' as any)}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
              >
                Solicitar novo link
              </button>
              <button
                onClick={() => router.push('/login')}
                className="w-full px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Voltar ao login
              </button>
            </div>
          </div>
        );

      case 'error':
      default:
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Erro na Verificação
            </h2>
            <p className="text-gray-600 mb-6">
              {errorMessage || 'Ocorreu um erro ao verificar seu link de acesso.'}
            </p>
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
              >
                Tentar novamente
              </button>
              <button
                onClick={() => router.push('/magic-link' as any)}
                className="w-full px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Solicitar novo link
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            e-vent
          </h1>
          <p className="text-gray-600">
            Plataforma Cristã de Eventos
          </p>
        </div>

        {/* Card principal */}
        <div className="bg-white p-8 rounded-lg shadow-md">
          {renderContent()}
        </div>

        {/* Voltar ao início */}
        <div className="text-center mt-6">
          <button
            onClick={() => router.push('/')}
            className="text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors"
          >
            ← Voltar ao início
          </button>
        </div>
      </div>
    </div>
  );
}