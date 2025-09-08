import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import { UserProvider } from '@/contexts/UserContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'e-vent | Plataforma Cristã de Eventos',
  description: 'Plataforma de eventos e ingressos focada na comunidade cristã brasileira',
  keywords: ['eventos', 'cristão', 'evangélico', 'igreja', 'ingressos', 'Brasil'],
  authors: [{ name: 'Event Platform Team' }],
  creator: 'Event Platform Team',
  publisher: 'Event Platform',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <UserProvider>
          <main>{children}</main>
        </UserProvider>
      </body>
    </html>
  );
}