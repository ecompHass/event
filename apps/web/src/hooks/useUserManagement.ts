import { useState, useCallback } from 'react';
import { UserType } from '@event-platform/shared-types';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  createdAt: string;
  isActive: boolean;
  phone?: string;
}

interface UserManagementHook {
  users: AdminUser[];
  loading: boolean;
  error: string | null;
  loadUsers: () => Promise<void>;
  promoteUser: (userId: string, newRole: UserType) => Promise<void>;
  deactivateUser: (userId: string) => Promise<void>;
  activateUser: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
}

export const useUserManagement = (): UserManagementHook => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Simular API call - substituir por chamada real à API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - substituir por dados reais da API
      const mockUsers: AdminUser[] = [
        {
          id: '1',
          name: 'João Silva',
          email: 'joao@exemplo.com',
          userType: UserType.USUARIO,
          createdAt: '2024-01-15T10:00:00Z',
          isActive: true,
          phone: '(11) 99999-9999'
        },
        {
          id: '2',
          name: 'Maria Santos',
          email: 'maria@igreja.com',
          userType: UserType.ORGANIZADOR,
          createdAt: '2024-02-20T14:30:00Z',
          isActive: true,
          phone: '(11) 88888-8888'
        },
        {
          id: '3',
          name: 'Pedro Costa',
          email: 'pedro@admin.com',
          userType: UserType.ADMIN,
          createdAt: '2024-01-10T09:15:00Z',
          isActive: true
        },
        {
          id: '4',
          name: 'Ana Oliveira',
          email: 'ana@teste.com',
          userType: UserType.USUARIO,
          createdAt: '2024-03-05T16:45:00Z',
          isActive: false
        },
        {
          id: '5',
          name: 'Carlos Mendes',
          email: 'carlos@organizador.com',
          userType: UserType.ORGANIZADOR,
          createdAt: '2024-02-28T11:20:00Z',
          isActive: true
        }
      ];

      setUsers(mockUsers);
    } catch (err) {
      setError('Erro ao carregar usuários');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const promoteUser = useCallback(async (userId: string, newRole: UserType) => {
    setError(null);

    try {
      // Simular API call - substituir por chamada real à API
      await new Promise(resolve => setTimeout(resolve, 500));

      setUsers(currentUsers =>
        currentUsers.map(user =>
          user.id === userId ? { ...user, userType: newRole } : user
        )
      );

      console.log(`Usuário ${userId} promovido para ${newRole}`);
    } catch (err) {
      setError('Erro ao promover usuário');
      console.error('Error promoting user:', err);
    }
  }, []);

  const deactivateUser = useCallback(async (userId: string) => {
    setError(null);

    try {
      // Simular API call - substituir por chamada real à API
      await new Promise(resolve => setTimeout(resolve, 500));

      setUsers(currentUsers =>
        currentUsers.map(user =>
          user.id === userId ? { ...user, isActive: false } : user
        )
      );

      console.log(`Usuário ${userId} desativado`);
    } catch (err) {
      setError('Erro ao desativar usuário');
      console.error('Error deactivating user:', err);
    }
  }, []);

  const activateUser = useCallback(async (userId: string) => {
    setError(null);

    try {
      // Simular API call - substituir por chamada real à API
      await new Promise(resolve => setTimeout(resolve, 500));

      setUsers(currentUsers =>
        currentUsers.map(user =>
          user.id === userId ? { ...user, isActive: true } : user
        )
      );

      console.log(`Usuário ${userId} ativado`);
    } catch (err) {
      setError('Erro ao ativar usuário');
      console.error('Error activating user:', err);
    }
  }, []);

  const deleteUser = useCallback(async (userId: string) => {
    setError(null);

    try {
      // Simular API call - substituir por chamada real à API
      await new Promise(resolve => setTimeout(resolve, 500));

      setUsers(currentUsers =>
        currentUsers.filter(user => user.id !== userId)
      );

      console.log(`Usuário ${userId} removido`);
    } catch (err) {
      setError('Erro ao remover usuário');
      console.error('Error deleting user:', err);
    }
  }, []);

  return {
    users,
    loading,
    error,
    loadUsers,
    promoteUser,
    deactivateUser,
    activateUser,
    deleteUser,
  };
};