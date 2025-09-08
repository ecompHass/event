'use client';

import { useState } from 'react';
import Navigation from '@/components/navigation/Navigation';
import { ConditionalRender } from '@/components/common/ConditionalRender';
import { ProtectedComponent } from '@/components/common/ProtectedComponent';
import Button from '@/components/ui/Button';
import { useUserProfile } from '@/hooks/useUserProfile';
import { UserType } from '@event-platform/shared-types';

export default function TestRolesPage() {
  const { user, isAuthenticated } = useUserProfile();
  const [simulatedRole, setSimulatedRole] = useState<UserType | null>(null);

  const testUser = simulatedRole ? { ...user, userType: simulatedRole } : user;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Teste de Interface Condicional
          </h1>
          <p className="text-gray-600">
            Esta página demonstra como a interface muda baseada no tipo de usuário logado.
          </p>
        </div>

        {/* Simulador de Roles */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Simular Diferentes Tipos de Usuário
          </h2>
          <div className="flex space-x-4">
            <Button
              size="sm"
              variant={simulatedRole === UserType.USUARIO ? 'default' : 'outline'}
              onClick={() => setSimulatedRole(UserType.USUARIO)}
            >
              Usuário
            </Button>
            <Button
              size="sm"
              variant={simulatedRole === UserType.ORGANIZADOR ? 'default' : 'outline'}
              onClick={() => setSimulatedRole(UserType.ORGANIZADOR)}
            >
              Organizador
            </Button>
            <Button
              size="sm"
              variant={simulatedRole === UserType.ADMIN ? 'default' : 'outline'}
              onClick={() => setSimulatedRole(UserType.ADMIN)}
            >
              Admin
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSimulatedRole(null)}
            >
              Resetar
            </Button>
          </div>
          {simulatedRole && (
            <p className="mt-2 text-sm text-blue-600">
              Simulando como: {simulatedRole}
            </p>
          )}
        </div>

        {/* Status do Usuário */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Status do Usuário Atual
          </h2>
          <div className="space-y-2">
            <p><strong>Autenticado:</strong> {isAuthenticated ? 'Sim' : 'Não'}</p>
            {user && (
              <>
                <p><strong>Nome:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Tipo:</strong> {simulatedRole || user.userType}</p>
              </>
            )}
          </div>
        </div>

        {/* Testes de Renderização Condicional */}
        <div className="space-y-8">
          {/* Teste 1: Botão Criar Evento (AC1) */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              AC1: Botão "Criar Evento" - Apenas para ORGANIZADOR e ADMIN
            </h3>
            <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
              <Button>+ Criar Evento</Button>
            </ConditionalRender>
            <ConditionalRender hasRole={UserType.USUARIO}>
              <p className="text-sm text-gray-500 italic">
                (Botão "Criar Evento" não visível para usuário comum)
              </p>
            </ConditionalRender>
            <ConditionalRender condition="unauthenticated">
              <p className="text-sm text-gray-500 italic">
                (Faça login para ver funcionalidades específicas)
              </p>
            </ConditionalRender>
          </div>

          {/* Teste 2: Menu de Navegação (AC2) */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              AC2: Menu de Navegação Baseado em Roles
            </h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Dashboard:</span>
                <ConditionalRender condition="authenticated">
                  <span className="text-green-600 text-sm">✓ Visível</span>
                </ConditionalRender>
                <ConditionalRender condition="unauthenticated">
                  <span className="text-red-600 text-sm">✗ Oculto</span>
                </ConditionalRender>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Meus Eventos:</span>
                <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
                  <span className="text-green-600 text-sm">✓ Visível</span>
                </ConditionalRender>
                <ConditionalRender hasRole={UserType.USUARIO}>
                  <span className="text-red-600 text-sm">✗ Oculto</span>
                </ConditionalRender>
                <ConditionalRender condition="unauthenticated">
                  <span className="text-red-600 text-sm">✗ Oculto</span>
                </ConditionalRender>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Administração:</span>
                <ConditionalRender hasRole={UserType.ADMIN}>
                  <span className="text-green-600 text-sm">✓ Visível</span>
                </ConditionalRender>
                <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.USUARIO]}>
                  <span className="text-red-600 text-sm">✗ Oculto</span>
                </ConditionalRender>
                <ConditionalRender condition="unauthenticated">
                  <span className="text-red-600 text-sm">✗ Oculto</span>
                </ConditionalRender>
              </div>
            </div>
          </div>

          {/* Teste 3: Funcionalidades de Usuário (AC3) */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              AC3: Funcionalidades para USUARIO
            </h3>
            <ConditionalRender hasRole={UserType.USUARIO}>
              <div className="space-y-2">
                <p className="text-sm text-green-600">✓ Ver eventos públicos</p>
                <p className="text-sm text-green-600">✓ Buscar eventos</p>
                <p className="text-sm text-green-600">✓ Ver minhas inscrições</p>
                <p className="text-sm text-red-600">✗ Criar eventos</p>
                <p className="text-sm text-red-600">✗ Painel administrativo</p>
              </div>
            </ConditionalRender>
            <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
              <p className="text-sm text-blue-600 italic">
                (Você tem permissões superiores e pode ver funcionalidades de usuário + suas próprias)
              </p>
            </ConditionalRender>
            <ConditionalRender condition="unauthenticated">
              <p className="text-sm text-gray-500 italic">
                (Faça login como usuário para ver estas funcionalidades)
              </p>
            </ConditionalRender>
          </div>

          {/* Teste 4: Funcionalidades de Admin (AC4) */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              AC4: Funcionalidades de ADMIN
            </h3>
            <ConditionalRender hasRole={UserType.ADMIN}>
              <div className="space-y-2">
                <p className="text-sm text-green-600">✓ Gerenciar usuários</p>
                <p className="text-sm text-green-600">✓ Aprovar organizadores</p>
                <p className="text-sm text-green-600">✓ Ver estatísticas da plataforma</p>
                <p className="text-sm text-green-600">✓ Acesso a todas as funcionalidades</p>
              </div>
            </ConditionalRender>
            <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.USUARIO]}>
              <p className="text-sm text-red-600">
                ✗ Acesso negado - apenas administradores
              </p>
            </ConditionalRender>
            <ConditionalRender condition="unauthenticated">
              <p className="text-sm text-gray-500 italic">
                (Faça login como administrador para ver estas funcionalidades)
              </p>
            </ConditionalRender>
          </div>

          {/* Teste 5: Consistência Visual (AC5) */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              AC5: Consistência Visual
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <ConditionalRender hasRole={UserType.USUARIO}>
                <div className="p-4 bg-blue-50 rounded-lg border">
                  <h4 className="font-medium text-blue-900">Interface de Usuário</h4>
                  <p className="text-sm text-blue-700">Design limpo e focado</p>
                </div>
              </ConditionalRender>
              
              <ConditionalRender hasRole={UserType.ORGANIZADOR}>
                <div className="p-4 bg-green-50 rounded-lg border">
                  <h4 className="font-medium text-green-900">Interface de Organizador</h4>
                  <p className="text-sm text-green-700">Ferramentas de gestão</p>
                </div>
              </ConditionalRender>
              
              <ConditionalRender hasRole={UserType.ADMIN}>
                <div className="p-4 bg-red-50 rounded-lg border">
                  <h4 className="font-medium text-red-900">Interface de Admin</h4>
                  <p className="text-sm text-red-700">Controle completo</p>
                </div>
              </ConditionalRender>
              
              <ConditionalRender condition="unauthenticated">
                <div className="p-4 bg-gray-50 rounded-lg border">
                  <h4 className="font-medium text-gray-900">Interface Pública</h4>
                  <p className="text-sm text-gray-700">Acesso limitado</p>
                </div>
              </ConditionalRender>
            </div>
          </div>
        </div>

        {/* Teste com ProtectedComponent */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h3 className="text-md font-medium text-gray-900 mb-3">
            Teste do ProtectedComponent
          </h3>
          
          <ProtectedComponent 
            requiredRole={UserType.ORGANIZADOR}
            fallback={
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-yellow-800">
                  Esta seção é visível apenas para organizadores e administradores.
                </p>
              </div>
            }
          >
            <div className="p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-green-800">
                ✓ Você tem acesso a esta funcionalidade de organizador!
              </p>
            </div>
          </ProtectedComponent>
        </div>
      </main>
    </div>
  );
}