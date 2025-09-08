'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useEvents } from '@/hooks/useEvents';
import { Event } from '@event-platform/shared-types';

interface EventListProps {
  className?: string;
}

const EventList = ({ className = '' }: EventListProps) => {
  const { getMyEvents, loading, error } = useEvents();
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    let isMounted = true;
    
    const loadEvents = async () => {
      const result = await getMyEvents();
      if (result && isMounted) {
        setEvents(result);
      }
    };
    
    loadEvents();
    
    return () => {
      isMounted = false;
    };
  }, [getMyEvents]);

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Meus Eventos</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Carregando eventos...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Meus Eventos</h3>
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">❌</div>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Meus Eventos</h3>
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">📅</div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">Nenhum evento criado</h4>
          <p className="text-gray-600 mb-4">Comece criando seu primeiro evento!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">
          Meus Eventos ({events.length})
        </h3>
      </div>
      
      <div className="space-y-4">
        {events.map((event) => (
          <div 
            key={event.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">
                  {event.name}
                </h4>
                <p className="text-sm text-gray-600 mb-2">
                  📍 {event.location}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  📅 {formatDate(event.date)}
                </p>
                <p className="text-sm text-gray-700">
                  {event.description}
                </p>
              </div>
              <div className="ml-4 flex flex-col items-end">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Ativo
                </span>
                <Link 
                  href={`/eventos/${event.id}`}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-800"
                >
                  Ver detalhes
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;