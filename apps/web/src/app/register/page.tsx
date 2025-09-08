'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import RegisterForm from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Conta criada com sucesso!
          </h2>
          
          <p className="text-gray-600 mb-6">
            Sua conta foi criada com sucesso. Agora você pode fazer login e começar a usar a plataforma.
          </p>
          
          <button
            onClick={() => router.push('/login' as any)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          >
            Ir para login
          </button>
          
          <button
            onClick={() => router.push('/')}
            className="w-full mt-2 text-gray-600 hover:text-gray-800 font-medium py-2 px-4 transition-colors"
          >
            Voltar ao início
          </button>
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
        <RegisterForm onSuccess={handleSuccess} />
        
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