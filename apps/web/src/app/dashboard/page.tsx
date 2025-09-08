'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import EventList from '@/components/events/EventList';
import PublicEventsList from '@/components/events/PublicEventsList';
import Navigation from '@/components/navigation/Navigation';
import { ConditionalRender } from '@/components/common/ConditionalRender';
import { useUserProfile } from '@/hooks/useUserProfile';
import { UserType } from '@event-platform/shared-types';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, canCreateEvents } = useUserProfile();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Bem-vindo, {user.name}! 👋
            </h2>
            <p className="text-gray-600">
              Sua conta foi criada com sucesso e você está logado na plataforma e-vent.
            </p>
          </div>
        </div>

        {/* Cards de informação */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Perfil</h3>
                <p className="text-sm text-gray-600">Gerencie suas informações</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4h4a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Eventos</h3>
                <p className="text-sm text-gray-600">Descubra eventos próximos</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Ingressos</h3>
                <p className="text-sm text-gray-600">Seus ingressos e histórico</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Eventos - apenas para organizadores */}
        <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
          <div className="mb-8">
            <EventList />
          </div>
        </ConditionalRender>

        {/* Para usuários comuns - mostrar eventos públicos */}
        <ConditionalRender hasRole={UserType.USUARIO}>
          <div className="mb-8">
            <PublicEventsList limit={3} />
          </div>
        </ConditionalRender>

        {/* Informações da conta */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Informações da Conta
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-700">Nome:</span>
              <span className="text-sm text-gray-900">{user.name}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-700">Email:</span>
              <span className="text-sm text-gray-900">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-sm font-medium text-gray-700">Telefone:</span>
                <span className="text-sm text-gray-900">{user.phone}</span>
              </div>
            )}
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-medium text-gray-700">Membro desde:</span>
              <span className="text-sm text-gray-900">
                {new Date(user.createdAt).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}