'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useEvents } from '@/hooks/useEvents';
import { Event } from '@event-platform/shared-types';
import Button from '@/components/ui/Button';

interface PublicEventsListProps {
  limit?: number;
  className?: string;
}

const PublicEventsList = ({ limit = 6, className = '' }: PublicEventsListProps) => {
  const { getAllPublicEvents, loading, error } = useEvents();
  const [events, setEvents] = useState<Event[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadEvents = async () => {
      const result = await getAllPublicEvents();
      if (result) {
        setEvents(result.slice(0, limit));
      }
    };
    
    loadEvents();
  }, [getAllPublicEvents, limit]);

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleEventClick = (eventId: string) => {
    router.push(`/eventos/${eventId}`);
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Eventos Próximos</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(limit)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-4 bg-gray-300 rounded mb-2"></div>
              <div className="h-3 bg-gray-300 rounded mb-1 w-2/3"></div>
              <div className="h-3 bg-gray-300 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Eventos Próximos</h3>
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">❌</div>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Eventos Próximos</h3>
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">📅</div>
          <p className="text-gray-600">Nenhum evento disponível no momento</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">
          Eventos Disponíveis
        </h3>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => router.push('/eventos')}
        >
          Ver todos
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <div 
            key={event.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
            onClick={() => handleEventClick(event.id)}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {event.name}
                </h4>
              </div>
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                {formatDate(event.date)}
              </span>
            </div>
            
            <p className="text-sm text-gray-600 mb-2 flex items-center">
              <span className="mr-1">📍</span>
              {event.location}
            </p>
            
            <p className="text-sm text-gray-700 line-clamp-2">
              {event.description}
            </p>
            
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                Gratuito
              </span>
              <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                Ver detalhes →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PublicEventsList;