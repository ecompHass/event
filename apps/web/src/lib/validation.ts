import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ter um formato válido')
    .toLowerCase(),
  
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128, 'Senha deve ter no máximo 128 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)'
    ),
  
  confirmPassword: z
    .string()
    .min(1, 'Confirmação de senha é obrigatória'),
  
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),
  
  phone: z
    .string()
    .regex(
      /^(\+?[1-9][0-9]{1,14})?$/,
      'Telefone deve ter um formato válido (ex: +5511999999999 ou 11999999999)'
    )
    .optional()
    .or(z.literal('')),
  
  acceptTerms: z
    .boolean()
    .refine((value) => value === true, 'Você deve aceitar os termos de uso'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ter um formato válido')
    .toLowerCase(),
  
  password: z
    .string()
    .min(1, 'Senha é obrigatória'),
});

export const magicLinkSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ter um formato válido')
    .toLowerCase(),
});

export const createEventSchema = z.object({
  name: z
    .string()
    .min(3, 'Nome do evento deve ter pelo menos 3 caracteres')
    .max(255, 'Nome do evento deve ter no máximo 255 caracteres')
    .trim(),
  
  date: z
    .string()
    .min(1, 'Data do evento é obrigatória')
    .refine((dateStr) => {
      const date = new Date(dateStr);
      return date > new Date();
    }, 'A data do evento deve ser no futuro'),
  
  location: z
    .string()
    .min(5, 'Local do evento deve ter pelo menos 5 caracteres')
    .max(500, 'Local do evento deve ter no máximo 500 caracteres')
    .trim(),
  
  description: z
    .string()
    .min(10, 'Descrição do evento deve ter pelo menos 10 caracteres')
    .max(2000, 'Descrição do evento deve ter no máximo 2000 caracteres')
    .trim(),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type MagicLinkFormData = z.infer<typeof magicLinkSchema>;
export type CreateEventFormData = z.infer<typeof createEventSchema>;