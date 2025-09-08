import rateLimit from 'express-rate-limit';
import { logger } from '../config/logger';

/**
 * Rate limiter para magic link requests
 * Permite máximo 5 tentativas por 15 minutos por IP
 */
export const magicLinkLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 tentativas por janela de tempo
  message: {
    success: false,
    message: 'Muitas tentativas de solicitar link mágico. Tente novamente em 15 minutos.',
    error: 'RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString()
  },
  standardHeaders: true, // Retorna informações de rate limit nos headers `RateLimit-*`
  legacyHeaders: false, // Remove headers `X-RateLimit-*`
  handler: (req, res) => {
    logger.warn('Rate limit excedido para magic link', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path,
    });

    res.status(429).json({
      success: false,
      message: 'Muitas tentativas de solicitar link mágico. Tente novamente em 15 minutos.',
      error: 'RATE_LIMIT_EXCEEDED',
      timestamp: new Date().toISOString()
    });
  },
});

/**
 * Rate limiter geral para endpoints de autenticação
 * Permite máximo 10 tentativas por 15 minutos por IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 tentativas por janela de tempo
  message: {
    success: false,
    message: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.',
    error: 'RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString()
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit excedido para autenticação', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path,
    });

    res.status(429).json({
      success: false,
      message: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.',
      error: 'RATE_LIMIT_EXCEEDED',
      timestamp: new Date().toISOString()
    });
  },
});