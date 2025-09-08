import Joi from 'joi';
import { CreateUserRequest, LoginRequest, MagicLinkRequest, CreateEventRequest, ValidationError } from '@event-platform/shared-types';

interface ValidationResult {
  isValid: boolean;
  errors?: ValidationError[];
}

/**
 * Schema de validação para registro de usuário
 */
const registrationSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .required()
    .messages({
      'string.empty': 'Email é obrigatório',
      'string.email': 'Email deve ter um formato válido',
      'any.required': 'Email é obrigatório'
    }),
  
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]'))
    .required()
    .messages({
      'string.empty': 'Senha é obrigatória',
      'string.min': 'Senha deve ter pelo menos 8 caracteres',
      'string.max': 'Senha deve ter no máximo 128 caracteres',
      'string.pattern.base': 'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)',
      'any.required': 'Senha é obrigatória'
    }),
  
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Nome é obrigatório',
      'string.min': 'Nome deve ter pelo menos 2 caracteres',
      'string.max': 'Nome deve ter no máximo 100 caracteres',
      'any.required': 'Nome é obrigatório'
    }),
  
  phone: Joi.string()
    .trim()
    .pattern(new RegExp('^\\+?[1-9][0-9]{1,14}$'))
    .optional()
    .allow('')
    .messages({
      'string.pattern.base': 'Telefone deve ter um formato válido (ex: +5511999999999 ou 11999999999)'
    })
});

/**
 * Schema de validação para login
 */
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .required()
    .messages({
      'string.empty': 'Email é obrigatório',
      'string.email': 'Email deve ter um formato válido',
      'any.required': 'Email é obrigatório'
    }),
  
  password: Joi.string()
    .min(1)
    .required()
    .messages({
      'string.empty': 'Senha é obrigatória',
      'any.required': 'Senha é obrigatória'
    })
});

/**
 * Schema de validação para magic link request
 */
const magicLinkSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .required()
    .messages({
      'string.empty': 'Email é obrigatório',
      'string.email': 'Email deve ter um formato válido',
      'any.required': 'Email é obrigatório'
    })
});

/**
 * Schema de validação para criação de evento
 */
const eventSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Nome do evento é obrigatório',
      'string.min': 'Nome do evento deve ter pelo menos 3 caracteres',
      'string.max': 'Nome do evento deve ter no máximo 255 caracteres',
      'any.required': 'Nome do evento é obrigatório'
    }),
  
  date: Joi.string()
    .isoDate()
    .required()
    .messages({
      'string.empty': 'Data do evento é obrigatória',
      'string.isoDate': 'Data do evento deve estar em formato ISO válido (YYYY-MM-DDTHH:mm:ss.sssZ)',
      'any.required': 'Data do evento é obrigatória'
    }),
  
  location: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Local do evento é obrigatório',
      'string.min': 'Local do evento deve ter pelo menos 5 caracteres',
      'string.max': 'Local do evento deve ter no máximo 500 caracteres',
      'any.required': 'Local do evento é obrigatório'
    }),
  
  description: Joi.string()
    .trim()
    .min(10)
    .max(2000)
    .required()
    .messages({
      'string.empty': 'Descrição do evento é obrigatória',
      'string.min': 'Descrição do evento deve ter pelo menos 10 caracteres',
      'string.max': 'Descrição do evento deve ter no máximo 2000 caracteres',
      'any.required': 'Descrição do evento é obrigatória'
    })
});

/**
 * Valida dados de registro de usuário
 */
export const validateRegistrationData = (data: CreateUserRequest): ValidationResult => {
  const { error } = registrationSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const errors: ValidationError[] = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return {
      isValid: false,
      errors
    };
  }

  return {
    isValid: true
  };
};

/**
 * Valida dados de login
 */
export const validateLoginData = (data: LoginRequest): ValidationResult => {
  const { error } = loginSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const errors: ValidationError[] = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return {
      isValid: false,
      errors
    };
  }

  return {
    isValid: true
  };
};

/**
 * Valida dados de magic link request
 */
export const validateMagicLinkData = (data: MagicLinkRequest): ValidationResult => {
  const { error } = magicLinkSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const errors: ValidationError[] = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return {
      isValid: false,
      errors
    };
  }

  return {
    isValid: true
  };
};

/**
 * Valida se um email tem formato válido
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valida se uma senha atende aos critérios de segurança
 */
export const isValidPassword = (password: string): boolean => {
  // Pelo menos 8 caracteres, 1 maiúscula, 1 minúscula, 1 número, 1 símbolo
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/;
  return passwordRegex.test(password);
};

/**
 * Valida dados de criação de evento
 */
export const validateEventData = (data: CreateEventRequest): ValidationResult => {
  const { error } = eventSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const errors: ValidationError[] = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return {
      isValid: false,
      errors
    };
  }

  return {
    isValid: true
  };
};

/**
 * Valida se uma string é um UUID válido
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};