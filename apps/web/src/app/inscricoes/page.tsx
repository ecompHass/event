'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/navigation/Navigation';
import { useUserProfile } from '@/hooks/useUserProfile';
import { UserType } from '@event-platform/shared-types';

export default function InscricoesPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useUserProfile();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
    // Redirecionar organizadores para seus eventos
    if (!isLoading && user && user.userType !== UserType.USUARIO) {
      router.push('/meus-eventos');
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user || user.userType !== UserType.USUARIO) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Acesso não autorizado
          </h1>
          <p className="text-gray-600 mb-6">
            Esta página é destinada apenas para usuários participantes.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Minhas Inscrições
          </h1>
          <p className="text-gray-600">
            Acompanhe seus eventos inscritos e gerencie suas participações.
          </p>
        </div>

        {/* Estado vazio */}
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-gray-400 text-6xl mb-4">🎟️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhuma inscrição encontrada
          </h3>
          <p className="text-gray-600 mb-6">
            Você ainda não se inscreveu em nenhum evento. Explore os eventos disponíveis e inscreva-se nos que mais interessar.
          </p>
          <button
            onClick={() => router.push('/eventos')}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <span className="mr-2">🔍</span>
            Descobrir Eventos
          </button>
        </div>

        {/* Informações sobre funcionalidade */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center">
            <div className="text-blue-600 mr-3">ℹ️</div>
            <div>
              <p className="text-blue-800 font-medium mb-1">
                Funcionalidade em Desenvolvimento
              </p>
              <p className="text-blue-700 text-sm">
                O sistema completo de gerenciamento de inscrições estará disponível em breve. 
                Por enquanto, você pode manifestar interesse nos eventos através da página de detalhes de cada evento.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}