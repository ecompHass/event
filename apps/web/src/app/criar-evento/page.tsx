'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import EventForm from '@/components/events/EventForm';

export default function CriarEventoPage() {
  const router = useRouter();
  const { getStoredUser } = useAuth();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Verificar se o usuário está autenticado
    const user = getStoredUser();
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    console.log('Verificando autenticação na página criar-evento:', { 
      hasUser: !!user, 
      hasToken: !!token,
      userEmail: user?.email 
    });
    
    if (!token || !user) {
      console.log('Usuário não autenticado, redirecionando para login');
      router.push('/login');
      return;
    }
    
    console.log('Usuário autenticado, carregando página de criação');
    setIsAuthenticated(true);
  }, [router]); // Removed getStoredUser from dependencies to fix infinite loop

  const handleEventCreated = (eventId: string) => {
    // Redirecionar para o dashboard ou página do evento após criação
    router.push('/dashboard');
  };

  // Loading state enquanto verifica autenticação
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <EventForm onSuccess={handleEventCreated} />
      </div>
    </div>
  );
}