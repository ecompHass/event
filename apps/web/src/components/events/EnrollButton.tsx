'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEnrollments } from '@/hooks/useEnrollments';
import Button from '@/components/ui/Button';

interface EnrollButtonProps {
  eventId: string;
  eventName?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

const EnrollButton = ({ 
  eventId, 
  eventName = 'este evento',
  className = '',
  size = 'lg',
  disabled = false
}: EnrollButtonProps) => {
  const router = useRouter();
  const { getStoredToken, getStoredUser } = useAuth();
  const { enrollInEvent, loading, error } = useEnrollments();
  const [enrollmentSuccess, setEnrollmentSuccess] = useState(false);

  const isAuthenticated = () => {
    return getStoredToken() && getStoredUser();
  };

  const handleEnrollClick = async () => {
    // Verificar se usuário está logado
    if (!isAuthenticated()) {
      // Redirecionar para login com redirect de volta
      router.push(`/login?redirect=/eventos/${eventId}`);
      return;
    }

    // Fazer inscrição
    const result = await enrollInEvent(eventId);
    
    if (result && result.success) {
      setEnrollmentSuccess(true);
      
      // Redirecionar para página de confirmação após 1 segundo
      setTimeout(() => {
        router.push(`/eventos/${eventId}/confirmacao`);
      }, 1000);
    }
  };

  // Estado de sucesso
  if (enrollmentSuccess) {
    return (
      <Button
        variant="primary"
        size={size}
        className={`${className} animate-pulse bg-green-600 hover:bg-green-700`}
        disabled={true}
      >
        ✅ Inscrito com sucesso!
      </Button>
    );
  }

  // Estado de erro
  if (error) {
    const isAlreadyEnrolled = error.error === 'ALREADY_ENROLLED';
    
    if (isAlreadyEnrolled) {
      return (
        <Button
          variant="secondary"
          size={size}
          className={className}
          disabled={true}
        >
          ✅ Já inscrito
        </Button>
      );
    }
    
    return (
      <div className="flex flex-col space-y-2">
        <Button
          variant="danger"
          size={size}
          className={className}
          onClick={handleEnrollClick}
          disabled={loading || disabled}
        >
          {loading ? 'Carregando...' : 'Tentar novamente'}
        </Button>
        <p className="text-red-600 text-sm">{error.message}</p>
      </div>
    );
  }

  // Estado normal
  return (
    <div className="flex flex-col space-y-2">
      <Button
        variant="primary"
        size={size}
        onClick={handleEnrollClick}
        disabled={loading || disabled}
        className={`${className} transition-all duration-200`}
      >
        {loading ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            <span>Inscrevendo...</span>
          </div>
        ) : (
          `Inscrever-se${eventName !== 'este evento' ? ` em ${eventName}` : ''}`
        )}
      </Button>
      
      {/* Informação sobre taxas */}
      <p className="text-sm text-gray-600 text-center">
        🎉 <strong>Gratuito!</strong> Sem taxas de inscrição
      </p>
    </div>
  );
};

export default EnrollButton;