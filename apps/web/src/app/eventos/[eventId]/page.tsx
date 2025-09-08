'use client';

import { useParams } from 'next/navigation';
import EventDetails from '@/components/events/EventDetails';
import EnrollButton from '@/components/events/EnrollButton';

export default function EventDetailsPage() {
  const params = useParams();
  const eventId = params?.eventId as string;

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-red-600">Erro</h1>
            <p className="text-gray-600 mt-2">ID do evento não foi fornecido.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        {/* Componente de detalhes do evento */}
        <EventDetails 
          eventId={eventId}
          className="mb-6"
        />

        {/* Componente de inscrição */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Inscreva-se agora!
            </h2>
            <EnrollButton 
              eventId={eventId}
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        {/* Botão de voltar */}
        <div className="text-center">
          <button
            onClick={() => window.history.back()}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Voltar para lista de eventos
          </button>
        </div>
      </div>
    </div>
  );
}