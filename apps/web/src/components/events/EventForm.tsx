'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEvents } from '@/hooks/useEvents';
import { createEventSchema, CreateEventFormData } from '@/lib/validation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

interface EventFormProps {
  onSuccess?: (eventId: string) => void;
}

const EventForm = ({ onSuccess }: EventFormProps) => {
  const router = useRouter();
  const { createEvent, loading, error } = useEvents();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEventFormData>({
    resolver: zodResolver(createEventSchema),
  });

  const onSubmit = async (data: CreateEventFormData) => {
    // Converter data para ISO string
    const eventData = {
      ...data,
      date: new Date(data.date).toISOString()
    };

    const result = await createEvent(eventData);
    
    if (result) {
      if (onSuccess) {
        onSuccess(result.id);
      } else {
        // Redirecionar para a página do evento ou dashboard
        router.push('/dashboard');
      }
    }
  };

  const getFieldError = (fieldName: string) => {
    // Primeiro verifica erros do formulário (validação client-side)
    if (errors[fieldName as keyof CreateEventFormData]) {
      return errors[fieldName as keyof CreateEventFormData]?.message;
    }
    
    // Depois verifica erros da API (validação server-side)
    if (error?.errors) {
      const serverError = error.errors.find(err => err.field === fieldName);
      return serverError?.message;
    }
    
    return undefined;
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Criar Novo Evento
        </h2>
        <p className="text-gray-600">
          Preencha as informações do seu evento
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Nome do Evento */}
        <Input
          label="Nome do Evento"
          type="text"
          placeholder="Ex: Culto de Jovens"
          error={getFieldError('name')}
          {...register('name')}
        />

        {/* Data do Evento */}
        <Input
          label="Data e Hora do Evento"
          type="datetime-local"
          error={getFieldError('date')}
          {...register('date')}
        />

        {/* Local do Evento */}
        <Input
          label="Local do Evento"
          type="text"
          placeholder="Ex: Igreja Central, Rua das Flores, 123"
          error={getFieldError('location')}
          {...register('location')}
        />

        {/* Descrição do Evento */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Descrição do Evento
          </label>
          <textarea
            id="description"
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Descreva seu evento, programação, palestrantes, etc."
            {...register('description')}
          />
          {getFieldError('description') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('description')}</p>
          )}
        </div>

        {/* Exibir erro geral da API */}
        {error && !error.errors && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error.message}</p>
          </div>
        )}

        {/* Botões */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.back()}
            className="flex-1"
          >
            Cancelar
          </Button>
          
          <Button
            type="submit"
            loading={loading || isSubmitting}
            className="flex-1"
          >
            {loading || isSubmitting ? 'Criando...' : 'Criar Evento'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;