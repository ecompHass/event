'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import MagicLinkForm from '@/components/auth/MagicLinkForm';

export default function MagicLinkPage() {
  const router = useRouter();
  const [emailSent, setEmailSent] = useState<string | null>(null);

  const handleSuccess = (email: string) => {
    setEmailSent(email);
  };

  if (emailSent) {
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

          {/* Confirmação de envio */}
          <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Email Enviado!
              </h2>
              <p className="text-gray-600">
                Enviamos um link de acesso para <strong>{emailSent}</strong>
              </p>
            </div>

            <div className="space-y-4">
              {/* Instruções */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">
                  📧 Próximos passos:
                </h3>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Verifique sua caixa de entrada</li>
                  <li>Clique no link &quot;Acessar minha conta&quot;</li>
                  <li>Você será redirecionado automaticamente</li>
                </ol>
              </div>

              {/* Aviso de expiração */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      ⏰ Link expira em 15 minutos
                    </h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Se não receber o email, verifique a pasta de spam
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Ações */}
            <div className="flex flex-col space-y-3 mt-6">
              <button
                onClick={() => setEmailSent(null)}
                className="w-full px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Enviar outro link
              </button>
              
              <button
                onClick={() => router.push('/login')}
                className="w-full px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Voltar ao login
              </button>
            </div>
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

        {/* Formulário */}
        <MagicLinkForm onSuccess={handleSuccess} />
        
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