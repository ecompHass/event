'use client';

import { useState, useEffect } from 'react';
import { useEvents } from '@/hooks/useEvents';
import { Event } from '@event-platform/shared-types';
import Button from '@/components/ui/Button';

interface EventDetailsProps {
  eventId: string;
  onRegisterClick?: () => void;
  className?: string;
}

const EventDetails = ({ eventId, onRegisterClick, className = '' }: EventDetailsProps) => {
  const { getEventById, loading, error } = useEvents();
  const [event, setEvent] = useState<Event | null>(null);

  useEffect(() => {
    const loadEvent = async () => {
      const result = await getEventById(eventId);
      if (result) {
        setEvent(result);
      }
    };
    
    if (eventId) {
      loadEvent();
    }
  }, [eventId]); // Removed getEventById from dependencies to fix infinite loop

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="h-4 bg-gray-300 rounded mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-2/3 mb-4"></div>
          <div className="h-20 bg-gray-300 rounded mb-6"></div>
          <div className="h-10 bg-gray-300 rounded w-32"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Erro ao carregar evento
          </h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <Button 
            variant="secondary" 
            onClick={() => window.location.reload()}
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📅</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Evento não encontrado
          </h2>
          <p className="text-gray-600">
            O evento que você procura não existe ou não está mais disponível.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      {/* Header com imagem (placeholder por enquanto) */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-32 rounded-t-lg relative">
        <div className="absolute inset-0 bg-black bg-opacity-20 rounded-t-lg"></div>
        <div className="absolute bottom-4 left-6 text-white">
          <div className="text-sm font-medium opacity-90">Evento</div>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="p-8">
        {/* Título do evento */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          {event.name}
        </h1>

        {/* Informações do evento */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Data e hora */}
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-lg p-3 mr-4">
              <div className="text-blue-600 text-xl">📅</div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">
                Data e Hora
              </h3>
              <p className="text-gray-600 capitalize">
                {formatDate(event.date)}
              </p>
            </div>
          </div>

          {/* Local */}
          <div className="flex items-start">
            <div className="bg-green-100 rounded-lg p-3 mr-4">
              <div className="text-green-600 text-xl">📍</div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">
                Local
              </h3>
              <p className="text-gray-600">
                {event.location}
              </p>
            </div>
          </div>
        </div>

        {/* Descrição */}
        <div className="mb-8">
          <h3 className="font-semibold text-gray-900 mb-3">
            Sobre o Evento
          </h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {event.description}
          </p>
        </div>

        {/* Botão de inscrição */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            variant="primary"
            size="lg"
            onClick={onRegisterClick}
            className="flex-1 sm:flex-none"
          >
            Participar do Evento
          </Button>
          
          <Button 
            variant="secondary"
            size="lg"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: event.name,
                  text: `Confira este evento: ${event.name}`,
                  url: window.location.href,
                });
              }
            }}
          >
            Compartilhar
          </Button>
        </div>
      </div>

      {/* Footer com informações adicionais */}
      <div className="border-t bg-gray-50 px-8 py-4 rounded-b-lg">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>
            Criado em {new Date(event.createdAt).toLocaleDateString('pt-BR')}
          </span>
          <span>
            ID do evento: {event.id.slice(-8)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;