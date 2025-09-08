'use client';

import { useParams, useRouter } from 'next/navigation';
import EventDetails from '@/components/events/EventDetails';
import { useState } from 'react';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventName: string;
}

const RegisterModal = ({ isOpen, onClose, eventName }: RegisterModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Participar do Evento
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="mb-6">
          <p className="text-gray-700 mb-4">
            Você está prestes a se inscrever no evento:
          </p>
          <p className="font-medium text-gray-900 mb-4">
            {eventName}
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="text-blue-600 mr-3">ℹ️</div>
              <div>
                <p className="text-blue-800 font-medium mb-1">
                  Funcionalidade em Desenvolvimento
                </p>
                <p className="text-blue-700 text-sm">
                  O sistema de inscrições estará disponível em breve. 
                  Entre em contato com o organizador para mais informações.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Fechar
          </button>
          <button
            onClick={() => {
              // Futuramente: implementar lógica de inscrição
              alert('Funcionalidade em desenvolvimento!');
            }}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Entrar em Contato
          </button>
        </div>
      </div>
    </div>
  );
};

export default function EventPage() {
  const params = useParams();
  const router = useRouter();
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [eventName, setEventName] = useState('');
  
  const eventId = params?.eventId as string;

  const handleRegisterClick = () => {
    setShowRegisterModal(true);
  };

  const handleBackClick = () => {
    router.back();
  };

  // Função para quando o evento é carregado, capturamos o nome
  const handleEventLoaded = (name: string) => {
    setEventName(name);
  };

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Evento não encontrado
          </h1>
          <p className="text-gray-600 mb-6">
            O ID do evento não foi fornecido ou é inválido.
          </p>
          <button
            onClick={handleBackClick}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header da página */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={handleBackClick}
                className="inline-flex items-center px-3 py-1 text-sm font-medium text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Voltar
              </button>
            </div>
            
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-lg font-medium text-gray-900 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md px-2 py-1 transition-colors"
                title="Ir para Dashboard"
              >
                e-vent
              </button>
            </div>

            <div className="w-20"></div> {/* Spacer para centralizar o logo */}
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EventDetails
          eventId={eventId}
          onRegisterClick={handleRegisterClick}
          className="mb-8"
        />

        {/* Informações adicionais */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Como Participar
          </h3>
          <div className="prose prose-sm text-gray-600">
            <ol className="space-y-2">
              <li>
                <strong>Clique em "Participar do Evento"</strong> para manifestar seu interesse
              </li>
              <li>
                <strong>Entre em contato</strong> com o organizador para confirmar sua participação
              </li>
              <li>
                <strong>Anote na agenda</strong> a data e local do evento
              </li>
              <li>
                <strong>Compartilhe</strong> com amigos que possam se interessar
              </li>
            </ol>
          </div>
        </div>
      </main>

      {/* Modal de inscrição */}
      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        eventName={eventName}
      />
    </div>
  );
}