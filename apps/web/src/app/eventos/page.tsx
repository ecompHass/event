'use client';

import React, { useState, useEffect } from 'react';
import { useEvents } from '@/hooks/useEvents';
import { useRouter } from 'next/navigation';
import { Event } from '@event-platform/shared-types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const EventsPage = () => {
  const { getAllPublicEvents, loading, error } = useEvents();
  const [events, setEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  // Carregar eventos quando o componente montar
  useEffect(() => {
    const loadEvents = async () => {
      const result = await getAllPublicEvents();
      if (result) {
        setEvents(result);
        setIsLoaded(true);
      }
    };
    
    if (!isLoaded) {
      loadEvents();
    }
  }, [getAllPublicEvents, isLoaded]);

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

  const handleEventClick = (eventId: string) => {
    router.push(`/eventos/${eventId}`);
  };

  // Filtrar eventos por termo de busca
  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && !isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Eventos</h1>
            <p className="text-gray-600 mt-2">Descubra eventos incríveis na comunidade cristã</p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(9)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6 animate-pulse">
                <div className="h-4 bg-gray-300 rounded mb-4"></div>
                <div className="h-3 bg-gray-300 rounded mb-2 w-2/3"></div>
                <div className="h-3 bg-gray-300 rounded mb-2 w-1/2"></div>
                <div className="h-20 bg-gray-300 rounded mb-4"></div>
                <div className="h-8 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <div className="text-red-500 text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar eventos</h2>
            <p className="text-gray-600 mb-8">{error.message}</p>
            <Button onClick={() => window.location.reload()}>
              Tentar novamente
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho da página */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Eventos</h1>
          <p className="text-gray-600 mb-6">
            Descubra eventos incríveis na comunidade cristã brasileira
          </p>
          
          {/* Barra de busca */}
          <div className="max-w-md">
            <Input
              type="text"
              placeholder="Buscar eventos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Lista de eventos */}
        {filteredEvents.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-6xl mb-4">📅</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {searchTerm ? 'Nenhum evento encontrado' : 'Nenhum evento disponível'}
            </h2>
            <p className="text-gray-600 mb-8">
              {searchTerm 
                ? 'Tente usar palavras-chave diferentes para encontrar eventos.'
                : 'Novos eventos serão publicados em breve. Volte mais tarde!'
              }
            </p>
            {searchTerm && (
              <Button variant="outline" onClick={() => setSearchTerm('')}>
                Limpar busca
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-all cursor-pointer group border border-gray-200 hover:border-blue-300"
                onClick={() => handleEventClick(event.id)}
              >
                <div className="p-6">
                  {/* Título e data */}
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">
                      {event.name}
                    </h3>
                  </div>
                  
                  {/* Data e hora */}
                  <div className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block mb-4">
                    📅 {formatDate(event.date)}
                  </div>
                  
                  {/* Local */}
                  <p className="text-sm text-gray-600 mb-3 flex items-center">
                    <span className="mr-2">📍</span>
                    {event.location}
                  </p>
                  
                  {/* Descrição */}
                  <p className="text-sm text-gray-700 mb-4 line-clamp-3 leading-relaxed">
                    {event.description}
                  </p>
                  
                  {/* Rodapé */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full font-medium">
                      Evento gratuito
                    </span>
                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center group-hover:translate-x-1 transition-transform">
                      Ver detalhes
                      <span className="ml-1">→</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mostrar total de eventos */}
        {filteredEvents.length > 0 && (
          <div className="mt-12 text-center text-gray-600">
            <p>
              {searchTerm 
                ? `${filteredEvents.length} evento(s) encontrado(s) para "${searchTerm}"`
                : `${filteredEvents.length} evento(s) disponível(is)`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;