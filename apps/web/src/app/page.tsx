'use client';

import PublicEventsList from '@/components/events/PublicEventsList';
import Navigation from '@/components/navigation/Navigation';
import { ConditionalRender } from '@/components/common/ConditionalRender';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            e-vent
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Plataforma de eventos e ingressos focada na comunidade cristã brasileira
          </p>
        </header>

        <main className="max-w-6xl mx-auto">
          {/* Call to Action - Only show for unauthenticated users */}
          <ConditionalRender condition="unauthenticated">
            <div className="text-center mb-8">
              <div className="inline-flex space-x-4">
                <a
                  href="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  Criar conta gratuita
                </a>
                <a
                  href="/login"
                  className="border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  Fazer login
                </a>
              </div>
            </div>
          </ConditionalRender>

          {/* Lista de Eventos Públicos */}
          <PublicEventsList limit={3} className="mb-8" />

          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              ✅ Sistema de Eventos Públicos Implementado
            </h2>
            <p className="text-gray-600 mb-4">
              Agora você pode navegar pelos eventos disponíveis na plataforma! Clique em qualquer evento 
              para ver seus detalhes completos e manifestar interesse em participar.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div className="border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Para Organizadores
                </h3>
                <ul className="text-gray-600 space-y-2">
                  <li>• Criação simples de eventos</li>
                  <li>• Gestão de ingressos e check-in</li>
                  <li>• Dashboard em tempo real</li>
                  <li>• Taxas transparentes</li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Para Participantes
                </h3>
                <ul className="text-gray-600 space-y-2">
                  <li>• Descoberta fácil de eventos</li>
                  <li>• Compra simples via Pix ou cartão</li>
                  <li>• Ingressos digitais com QR Code</li>
                  <li>• Favoritar organizadores</li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}