'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { Event } from '@event-platform/shared-types';
import Button from '@/components/ui/Button';

export default function ConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.eventId as string;
  
  const { getEventById, loading: eventLoading } = useEvents();
  const { getStoredUser } = useAuth();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (!eventId) return;

    // Carregar dados do evento
    const loadEvent = async () => {
      const result = await getEventById(eventId);
      if (result) {
        setEvent(result);
      }
    };

    // Carregar usuário autenticado
    const loadUser = () => {
      const userData = getStoredUser();
      setUser(userData);
    };

    loadEvent();
    loadUser();
  }, [eventId, getEventById, getStoredUser]);

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-red-600">Erro</h1>
            <p className="text-gray-600 mt-2">ID do evento não foi fornecido.</p>
          </div>
        </div>
      </div>
    );
  }

  if (eventLoading || !event) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando confirmação...</p>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Confirmação principal */}
        <div className="bg-white rounded-lg shadow-lg p-8 text-center mb-6">
          {/* Ícone de sucesso */}
          <div className="text-green-500 text-6xl mb-4">
            ✅
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Inscrição Confirmada!
          </h1>
          
          <p className="text-lg text-gray-600 mb-6">
            Parabéns! Sua inscrição foi realizada com sucesso.
          </p>

          {/* Informações do usuário */}
          {user && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Dados da Inscrição</h3>
              <p className="text-gray-700"><strong>Nome:</strong> {user.name}</p>
              <p className="text-gray-700"><strong>E-mail:</strong> {user.email}</p>
            </div>
          )}

          {/* Informações do evento */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Detalhes do Evento</h3>
            <div className="text-left space-y-2">
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">📅</span>
                <div>
                  <p className="font-medium text-gray-900">{event.name}</p>
                  <p className="text-gray-600 text-sm">{formatDate(event.date)}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">📍</span>
                <div>
                  <p className="text-gray-700">{event.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Informações sobre taxas */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center mb-2">
              <span className="text-green-600 text-2xl mr-2">🎉</span>
              <h3 className="font-semibold text-green-800">Sem Taxa de Serviço</h3>
            </div>
            <p className="text-green-700 text-sm">
              Sua inscrição foi <strong>totalmente gratuita</strong>. Não cobramos nenhuma taxa adicional!
            </p>
          </div>

          {/* Próximos passos */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-yellow-800 mb-2">📧 Próximos Passos</h3>
            <p className="text-yellow-700 text-sm">
              Em breve você receberá um e-mail de confirmação com seu <strong>QR Code de entrada</strong>. 
              Guarde este e-mail para apresentar no dia do evento.
            </p>
          </div>
        </div>

        {/* Botões de ação */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="primary"
            onClick={() => router.push('/eventos')}
            className="flex-1 sm:flex-none"
          >
            Ver Outros Eventos
          </Button>
          
          <Button
            variant="secondary"
            onClick={() => router.push('/dashboard')}
            className="flex-1 sm:flex-none"
          >
            Ir para Dashboard
          </Button>
        </div>

        {/* Link para detalhes do evento */}
        <div className="text-center mt-6">
          <button
            onClick={() => router.push(`/eventos/${eventId}`)}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            ← Voltar para detalhes do evento
          </button>
        </div>
      </div>
    </div>
  );
}