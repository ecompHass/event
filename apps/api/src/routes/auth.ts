import { Router } from 'express';
import { register, login, getProfile, requestMagicLink, verifyMagicLink, changePassword } from '../controllers/auth';
import { authenticateToken, preventUserTypeModification } from '../middleware/auth';
import { authLimiter, magicLinkLimiter } from '../middleware/rateLimiter';

const router = Router();

/**
 * POST /api/auth/register
 * Registra um novo usuário
 */
router.post('/register', authLimiter, preventUserTypeModification, register);

/**
 * POST /api/auth/login  
 * Autentica um usuário e retorna um token JWT
 */
router.post('/login', authLimiter, login);

/**
 * GET /api/auth/profile
 * Obtém informações do usuário autenticado
 * Requer autenticação via token JWT
 */
router.get('/profile', authenticateToken, getProfile);

/**
 * POST /api/auth/magic-link
 * Solicita um magic link para autenticação sem senha
 */
router.post('/magic-link', magicLinkLimiter, requestMagicLink);

/**
 * GET /api/auth/verify-magic/:token
 * Verifica e autentica via magic link token
 */
router.get('/verify-magic/:token', verifyMagicLink);

/**
 * POST /api/auth/change-password
 * Permite mudança de senha do usuário autenticado
 * Requer autenticação via token JWT
 */
router.post('/change-password', authenticateToken, authLimiter, changePassword);

export { router as authRoutes };