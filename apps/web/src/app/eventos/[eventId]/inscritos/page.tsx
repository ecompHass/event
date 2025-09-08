'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useEvents';
import { Event } from '@event-platform/shared-types';
import EnrollmentsList from '@/components/events/EnrollmentsList';

export default function InscritosPage() {
  const params = useParams();
  const router = useRouter();
  const { getStoredUser, loading: authLoading } = useAuth();
  const user = getStoredUser();
  const { getEventById, loading: eventLoading, error: eventError } = useEvents();
  const [event, setEvent] = useState<Event | null>(null);
  const [isOrganizer, setIsOrganizer] = useState(false);

  const eventId = params.eventId as string;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const loadEvent = async () => {
      if (!eventId) return;
      
      const result = await getEventById(eventId);
      if (result) {
        setEvent(result);
        // Check if current user is the organizer
        if (user && result.organizerId === user.id) {
          setIsOrganizer(true);
        } else {
          setIsOrganizer(false);
        }
      }
    };

    if (user && eventId) {
      loadEvent();
    }
  }, [eventId, user, getEventById]);

  // Show loading while auth or event is loading
  if (authLoading || eventLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Carregando...</span>
        </div>
      </div>
    );
  }

  // Show error if event couldn't be loaded
  if (eventError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Erro ao carregar evento</h2>
          <p className="text-gray-600 mb-4">{eventError.message}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Show error if user is not the organizer
  if (event && user && !isOrganizer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-yellow-500 text-4xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 mb-4">
            Apenas o organizador do evento pode ver a lista de inscritos.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => router.push(`/eventos/${eventId}`)}
              className="block w-full sm:inline-flex sm:w-auto items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Ver Evento
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="block w-full sm:inline-flex sm:w-auto sm:ml-2 items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Voltar ao Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show page content if user is authenticated and is the organizer
  if (!event || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Carregando evento...</span>
        </div>
      </div>
    );
  }

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
            <button 
              onClick={() => router.push('/dashboard')}
              className="hover:text-gray-700"
            >
              Dashboard
            </button>
            <span>›</span>
            <button 
              onClick={() => router.push(`/eventos/${eventId}`)}
              className="hover:text-gray-700"
            >
              {event.name}
            </button>
            <span>›</span>
            <span className="text-gray-900">Inscritos</span>
          </nav>
          
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {event.name}
                </h1>
                <div className="space-y-2 text-sm text-gray-600">
                  <p className="flex items-center">
                    <span className="mr-2">📅</span>
                    {formatDate(event.date)}
                  </p>
                  <p className="flex items-center">
                    <span className="mr-2">📍</span>
                    {event.location}
                  </p>
                </div>
                {event.description && (
                  <p className="text-gray-700 mt-3">
                    {event.description}
                  </p>
                )}
              </div>
              <div className="ml-4">
                <button
                  onClick={() => router.push(`/eventos/${eventId}`)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Ver Evento
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollments List */}
        <EnrollmentsList eventId={eventId} />
      </div>
    </div>
  );
}