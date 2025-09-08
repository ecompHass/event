'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { magicLinkSchema, MagicLinkFormData } from '@/lib/validation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

interface MagicLinkFormProps {
  onSuccess?: (email: string) => void;
}

const MagicLinkForm = ({ onSuccess }: MagicLinkFormProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MagicLinkFormData>({
    resolver: zodResolver(magicLinkSchema),
  });

  const onSubmit = async (data: MagicLinkFormData) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        onSuccess?.(data.email);
      } else {
        setError(result.message || 'Erro ao solicitar link mágico');
      }
    } catch (error) {
      console.error('Erro ao solicitar magic link:', error);
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 7.89a2 2 0 002.83 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Link Mágico
        </h2>
        <p className="text-gray-600">
          Digite seu email e receba um link de acesso por email
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Alert de erro geral */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Email */}
        <Input
          {...register('email')}
          type="email"
          label="Email"
          placeholder="seu@email.com"
          error={errors.email?.message}
          disabled={loading}
          helper="Você receberá um link para acessar sua conta"
        />

        {/* Botão de submit */}
        <Button
          type="submit"
          fullWidth
          loading={loading}
          disabled={loading}
          className="mt-6"
        >
          {loading ? 'Enviando...' : 'Enviar link mágico'}
        </Button>
      </form>

      {/* Informações adicionais */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Como funciona?
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Digite seu email cadastrado</li>
                <li>Receba um link seguro por email</li>
                <li>Clique no link para fazer login automaticamente</li>
                <li>O link expira em 15 minutos</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Link de volta */}
      <div className="text-center mt-6">
        <a 
          href="/login" 
          className="text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors"
        >
          ← Voltar ao login
        </a>
      </div>
    </div>
  );
};

export default MagicLinkForm;