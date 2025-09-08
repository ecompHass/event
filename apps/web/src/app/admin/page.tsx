'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/navigation/Navigation';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useUserManagement } from '@/hooks/useUserManagement';
import { UserType } from '@event-platform/shared-types';

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading, canAccessAdmin } = useUserProfile();
  const {
    users,
    loading: loadingUsers,
    error,
    loadUsers,
    promoteUser,
    deactivateUser,
    activateUser,
    deleteUser
  } = useUserManagement();
  const [selectedTab, setSelectedTab] = useState<'users' | 'organizers' | 'statistics'>('users');

  useEffect(() => {
    if (!isLoading && !canAccessAdmin) {
      router.push('/dashboard');
    }
  }, [isLoading, canAccessAdmin, router]);

  useEffect(() => {
    if (canAccessAdmin) {
      loadUsers();
    }
  }, [canAccessAdmin, loadUsers]);

  const getUserTypeLabel = (userType: UserType) => {
    switch (userType) {
      case UserType.ADMIN:
        return 'Administrador';
      case UserType.ORGANIZADOR:
        return 'Organizador';
      case UserType.USUARIO:
        return 'Usuário';
      default:
        return 'Desconhecido';
    }
  };

  const getUserTypeColor = (userType: UserType) => {
    switch (userType) {
      case UserType.ADMIN:
        return 'bg-red-100 text-red-800';
      case UserType.ORGANIZADOR:
        return 'bg-green-100 text-green-800';
      case UserType.USUARIO:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handlePromoteUser = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    let newRole: UserType;
    if (user.userType === UserType.USUARIO) {
      newRole = UserType.ORGANIZADOR;
    } else if (user.userType === UserType.ORGANIZADOR) {
      newRole = UserType.ADMIN;
    } else {
      return; // Admin não pode ser promovido
    }

    await promoteUser(userId, newRole);
  };

  const handleToggleUserStatus = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (user.isActive) {
      await deactivateUser(userId);
    } else {
      await activateUser(userId);
    }
  };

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

  if (!canAccessAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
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
              Painel de Administração
            </h1>
            <p className="text-gray-600">
              Gerencie usuários e configurações da plataforma e-vent
            </p>
          </div>

          {/* Navegação por abas */}
          <div className="mb-8">
            <nav className="flex space-x-8">
              <button
                onClick={() => setSelectedTab('users')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Gerenciar Usuários
              </button>
              <button
                onClick={() => setSelectedTab('organizers')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'organizers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Aprovar Organizadores
              </button>
              <button
                onClick={() => setSelectedTab('statistics')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'statistics'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Estatísticas
              </button>
            </nav>
          </div>

          {/* Conteúdo das abas */}
          {selectedTab === 'users' && (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Lista de Usuários
                  </h3>
                  <span className="text-sm text-gray-500">
                    {users.length} usuários cadastrados
                  </span>
                </div>

                {error && (
                  <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                  </div>
                )}

                {loadingUsers ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usuário
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipo
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Data de Cadastro
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-medium text-gray-600">
                                    {user.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {user.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUserTypeColor(user.userType)}`}>
                                {getUserTypeLabel(user.userType)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                user.isActive 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {user.isActive ? 'Ativo' : 'Inativo'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex space-x-2">
                                {user.userType !== UserType.ADMIN && (
                                  <button
                                    onClick={() => handlePromoteUser(user.id)}
                                    className="text-blue-600 hover:text-blue-900"
                                  >
                                    Promover
                                  </button>
                                )}
                                <button
                                  onClick={() => handleToggleUserStatus(user.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  {user.isActive ? 'Desativar' : 'Ativar'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedTab === 'organizers' && (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Solicitações de Organizadores
                </h3>
                <p className="text-gray-600">
                  Funcionalidade em desenvolvimento. Aqui serão listadas as solicitações 
                  de usuários para se tornarem organizadores de eventos.
                </p>
              </div>
            </div>
          )}

          {selectedTab === 'statistics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Total de Usuários</h3>
                    <p className="text-2xl font-bold text-blue-600">{users.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Organizadores</h3>
                    <p className="text-2xl font-bold text-green-600">
                      {users.filter(u => u.userType === UserType.ORGANIZADOR).length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Usuários Ativos</h3>
                    <p className="text-2xl font-bold text-purple-600">
                      {users.filter(u => u.isActive).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
  );
}