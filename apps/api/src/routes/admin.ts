import { Router } from 'express';
import { authenticateToken, requireAdmin, preventUserTypeModification } from '../middleware/auth';
import { promoteUser, getUsersList, getPromotionHistory } from '../controllers/admin';
import { getSecurityAuditLogs, getSuspiciousActivity } from '../controllers/securityAudit';
import { monitorAdminAccess } from '../middleware/securityMonitor';

const router = Router();

// Aplicar middleware de autenticação e autorização para todas as rotas admin
router.use(authenticateToken);
router.use(requireAdmin);
router.use(monitorAdminAccess);

/**
 * @route GET /api/admin/users
 * @desc Listar todos os usuários para administração
 * @access Private (Admin only)
 */
router.get('/users', getUsersList);

/**
 * @route PUT /api/admin/users/:userId/promote
 * @desc Promover usuário USUARIO para ORGANIZADOR
 * @access Private (Admin only)
 */
router.put('/users/:userId/promote', preventUserTypeModification, promoteUser);

/**
 * @route GET /api/admin/promotions
 * @desc Histórico de promoções de usuários
 * @access Private (Admin only)
 */
router.get('/promotions', getPromotionHistory);

/**
 * @route GET /api/admin/security/audit-logs
 * @desc Consultar logs de auditoria de segurança
 * @access Private (Admin only)
 */
router.get('/security/audit-logs', getSecurityAuditLogs);

/**
 * @route GET /api/admin/security/suspicious-activity
 * @desc Consultar atividades suspeitas
 * @access Private (Admin only)
 */
router.get('/security/suspicious-activity', getSuspiciousActivity);

export { router as adminRoutes };