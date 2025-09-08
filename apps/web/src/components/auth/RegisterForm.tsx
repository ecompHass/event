'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, RegisterFormData } from '@/lib/validation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

interface RegisterFormProps {
  onSuccess?: () => void;
}

const RegisterForm = ({ onSuccess }: RegisterFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register: registerUser, loading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    const { confirmPassword, acceptTerms, ...userData } = data;
    
    const success = await registerUser(userData);
    
    if (success) {
      reset();
      onSuccess?.();
    }
  };

  const getFieldError = (fieldName: string) => {
    // Primeiro verifica erros do formulário (validação client-side)
    if (errors[fieldName as keyof RegisterFormData]) {
      return errors[fieldName as keyof RegisterFormData]?.message;
    }
    
    // Depois verifica erros da API (validação server-side)
    if (error?.errors) {
      const serverError = error.errors.find(err => err.field === fieldName);
      return serverError?.message;
    }
    
    return undefined;
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Criar Conta
        </h2>
        <p className="text-gray-600">
          Junte-se à comunidade e-vent
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Alert de erro geral */}
        {error?.message && !error.errors && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
            {error.message}
          </div>
        )}

        {/* Nome */}
        <Input
          {...register('name')}
          type="text"
          label="Nome completo *"
          placeholder="Digite seu nome completo"
          error={getFieldError('name')}
          disabled={loading}
        />

        {/* Email */}
        <Input
          {...register('email')}
          type="email"
          label="Email *"
          placeholder="seu@email.com"
          error={getFieldError('email')}
          disabled={loading}
        />

        {/* Telefone */}
        <Input
          {...register('phone')}
          type="tel"
          label="Telefone (opcional)"
          placeholder="(11) 99999-9999 ou +5511999999999"
          helper="Formato: (11) 99999-9999 ou +5511999999999"
          error={getFieldError('phone')}
          disabled={loading}
        />

        {/* Senha */}
        <div className="relative">
          <Input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            label="Senha *"
            placeholder="Digite sua senha"
            error={getFieldError('password')}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-8 text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            {showPassword ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Confirmar Senha */}
        <div className="relative">
          <Input
            {...register('confirmPassword')}
            type={showConfirmPassword ? 'text' : 'password'}
            label="Confirmar senha *"
            placeholder="Digite sua senha novamente"
            error={getFieldError('confirmPassword')}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-8 text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            {showConfirmPassword ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Termos de uso */}
        <div className="flex items-start">
          <input
            {...register('acceptTerms')}
            type="checkbox"
            className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            disabled={loading}
          />
          <label className="ml-2 text-sm text-gray-700">
            Aceito os{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800 underline">
              Termos de Uso
            </a>{' '}
            e{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800 underline">
              Política de Privacidade
            </a>
            *
          </label>
        </div>
        
        {getFieldError('acceptTerms') && (
          <p className="text-sm text-red-600">
            {getFieldError('acceptTerms')}
          </p>
        )}

        {/* Botão de submit */}
        <Button
          type="submit"
          fullWidth
          loading={loading || isSubmitting}
          disabled={loading || isSubmitting}
          className="mt-6"
        >
          {loading ? 'Criando conta...' : 'Criar conta'}
        </Button>

        {/* Requisitos da senha */}
        <div className="mt-4 text-xs text-gray-500">
          <p className="font-medium mb-1">Requisitos da senha:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Pelo menos 8 caracteres</li>
            <li>1 letra minúscula e 1 maiúscula</li>
            <li>1 número</li>
            <li>1 símbolo (@$!%*?&)</li>
          </ul>
        </div>
      </form>

      {/* Link para login */}
      <div className="text-center mt-6">
        <p className="text-sm text-gray-600">
          Já tem uma conta?{' '}
          <a href="/login" className="text-blue-600 hover:text-blue-800 font-medium">
            Faça login
          </a>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;