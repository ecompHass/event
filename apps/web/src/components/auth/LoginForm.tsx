'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema, LoginFormData } from '@/lib/validation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

interface LoginFormProps {
  onSuccess?: () => void;
}

const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    const result = await login(data);
    
    if (result) {
      onSuccess?.();
    }
  };

  const getFieldError = (fieldName: string) => {
    // Primeiro verifica erros do formulário (validação client-side)
    if (errors[fieldName as keyof LoginFormData]) {
      return errors[fieldName as keyof LoginFormData]?.message;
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
          Entrar
        </h2>
        <p className="text-gray-600">
          Acesse sua conta e-vent
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Alert de erro geral */}
        {error?.message && !error.errors && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
            {error.message}
          </div>
        )}

        {/* Email */}
        <Input
          {...register('email')}
          type="email"
          label="Email"
          placeholder="seu@email.com"
          error={getFieldError('email')}
          disabled={loading}
        />

        {/* Senha */}
        <div className="relative">
          <Input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            label="Senha"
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

        {/* Botão de submit */}
        <Button
          type="submit"
          fullWidth
          loading={loading || isSubmitting}
          disabled={loading || isSubmitting}
          className="mt-6"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>

      {/* Divisor */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">ou</span>
        </div>
      </div>

      {/* Magic Link Option */}
      <div className="text-center mb-4">
        <a
          href="/magic-link"
          className="inline-flex items-center justify-center w-full px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 7.89a2 2 0 002.83 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Entrar com link mágico
        </a>
      </div>

      {/* Link para registro */}
      <div className="text-center mt-6">
        <p className="text-sm text-gray-600">
          Não tem uma conta?{' '}
          <a href="/register" className="text-blue-600 hover:text-blue-800 font-medium">
            Criar conta
          </a>
        </p>
        
        <p className="text-sm text-gray-500 mt-2">
          <a href="#" className="text-blue-600 hover:text-blue-800">
            Esqueci minha senha
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;