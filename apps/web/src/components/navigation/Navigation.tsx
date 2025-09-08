'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import { ConditionalRender } from '@/components/common/ConditionalRender';
import { UserType } from '@event-platform/shared-types';

interface NavigationItem {
  name: string;
  href: string;
  requireAuth?: boolean;
  requiredRole?: UserType | UserType[];
  icon?: React.ReactNode;
}

const Navigation = () => {
  const router = useRouter();
  const { logout } = useAuth();
  const {
    user,
    isAuthenticated,
    canCreateEvents,
    canAccessAdmin,
    isLoading
  } = useUserProfile();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // Navigation items based on user role
  const getNavigationItems = (): NavigationItem[] => {
    const items: NavigationItem[] = [
      {
        name: 'Início',
        href: '/',
      },
      {
        name: 'Eventos',
        href: '/eventos',
      },
    ];

    if (isAuthenticated) {
      items.push({
        name: 'Dashboard',
        href: '/dashboard',
        requireAuth: true,
      });

      // Minhas Inscrições - apenas para usuários comuns
      if (user?.userType === UserType.USUARIO) {
        items.push({
          name: 'Minhas Inscrições',
          href: '/inscricoes',
          requireAuth: true,
          requiredRole: UserType.USUARIO,
        });
      }

      // Organizer features
      if (canCreateEvents) {
        items.push({
          name: 'Meus Eventos',
          href: '/meus-eventos',
          requiredRole: [UserType.ORGANIZADOR, UserType.ADMIN],
        });
      }

      // Admin features
      if (canAccessAdmin) {
        items.push({
          name: 'Administração',
          href: '/admin',
          requiredRole: UserType.ADMIN,
        });
      }
    }

    return items;
  };

  const navigationItems = getNavigationItems();

  if (isLoading) {
    return (
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className="text-xl font-bold text-blue-600">
                  e-vent
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white shadow sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side - Logo and main navigation */}
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="text-xl font-bold text-blue-600">
                e-vent
              </Link>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              {navigationItems.map((item) => (
                <Fragment key={item.name}>
                  <ConditionalRender
                    condition={item.requireAuth ? 'authenticated' : undefined}
                    hasRole={item.requiredRole}
                  >
                    <Link
                      href={item.href}
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-colors duration-200"
                    >
                      {item.icon && <span className="mr-2">{item.icon}</span>}
                      {item.name}
                    </Link>
                  </ConditionalRender>
                </Fragment>
              ))}
            </div>
          </div>

          {/* Right side - User menu and actions */}
          <div className="flex items-center space-x-4">
            {/* Create Event Button - Only for organizers and admins */}
            <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
              <Link href="/criar-evento">
                <Button size="sm" className="hidden sm:block">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Criar Evento
                </Button>
              </Link>
            </ConditionalRender>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* User info */}
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <ConditionalRender hasRole={UserType.ADMIN}>
                    <p className="text-xs text-blue-600 font-medium">Administrador</p>
                  </ConditionalRender>
                  <ConditionalRender hasRole={UserType.ORGANIZADOR} customCondition={user?.userType === UserType.ORGANIZADOR}>
                    <p className="text-xs text-green-600 font-medium">Organizador</p>
                  </ConditionalRender>
                  <ConditionalRender hasRole={UserType.USUARIO} customCondition={user?.userType === UserType.USUARIO}>
                    <p className="text-xs text-gray-500">Usuário</p>
                  </ConditionalRender>
                </div>

                {/* User avatar placeholder */}
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Logout button */}
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Sair
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Entrar
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">
                    Criar Conta
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu - simplified for now */}
      <div className="sm:hidden">
        <div className="pt-2 pb-3 space-y-1 bg-gray-50">
          {navigationItems.map((item) => (
            <Fragment key={`mobile-${item.name}`}>
              <ConditionalRender
                condition={item.requireAuth ? 'authenticated' : undefined}
                hasRole={item.requiredRole}
              >
                <Link
                  href={item.href}
                  className="block pl-3 pr-4 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                >
                  {item.name}
                </Link>
              </ConditionalRender>
            </Fragment>
          ))}
          
          {/* Mobile Create Event Button */}
          <ConditionalRender hasRole={[UserType.ORGANIZADOR, UserType.ADMIN]}>
            <Link
              href="/criar-evento"
              className="block pl-3 pr-4 py-2 text-base font-medium text-blue-600 hover:text-blue-900 hover:bg-gray-100"
            >
              + Criar Evento
            </Link>
          </ConditionalRender>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;