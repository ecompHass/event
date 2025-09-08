import { Router } from 'express';
import { createEvent, getMyEvents, getEventById } from '../controllers/event';
import { updateEvent, deleteEvent } from '../controllers/eventUpdate';
import { createEnrollment, getEventEnrollments } from '../controllers/enrollment';
import { processCheckIn } from '../controllers/checkin';
import { authenticateToken, requireAdminOrOrganizer, preventUserTypeModification } from '../middleware/auth';
import { monitorAdminAccess } from '../middleware/securityMonitor';

const router = Router();

/**
 * @route POST /api/events
 * @desc Criar um novo evento
 * @access Private (admin ou organizador autenticado)
 */
router.post('/', authenticateToken, requireAdminOrOrganizer, preventUserTypeModification, monitorAdminAccess, createEvent);

/**
 * @route GET /api/events/my
 * @desc Buscar eventos do organizador autenticado
 * @access Private (admin ou organizador autenticado)
 */
router.get('/my', authenticateToken, requireAdminOrOrganizer, getMyEvents);

/**
 * @route GET /api/events/:eventId
 * @desc Buscar evento específico por ID
 * @access Public
 */
router.get('/:eventId', getEventById);

/**
 * @route PUT /api/events/:eventId
 * @desc Atualizar evento (apenas dono ou ADMIN)
 * @access Private (admin ou organizador dono do evento)
 */
router.put('/:eventId', authenticateToken, requireAdminOrOrganizer, preventUserTypeModification, monitorAdminAccess, updateEvent);

/**
 * @route DELETE /api/events/:eventId
 * @desc Deletar evento (apenas dono ou ADMIN)
 * @access Private (admin ou organizador dono do evento)
 */
router.delete('/:eventId', authenticateToken, requireAdminOrOrganizer, preventUserTypeModification, monitorAdminAccess, deleteEvent);

/**
 * @route POST /api/events/:eventId/enrollments
 * @desc Criar inscrição em um evento
 * @access Private (participante autenticado)
 */
router.post('/:eventId/enrollments', authenticateToken, createEnrollment);

/**
 * @route GET /api/events/:eventId/enrollments
 * @desc Listar inscritos de um evento
 * @access Private (admin ou organizador autenticado)
 */
router.get('/:eventId/enrollments', authenticateToken, requireAdminOrOrganizer, getEventEnrollments);

/**
 * @route POST /api/events/:eventId/check-in
 * @desc Validar QR Code e realizar check-in
 * @access Private (admin ou organizador autenticado)
 */
router.post('/:eventId/check-in', authenticateToken, requireAdminOrOrganizer, processCheckIn);

export default router;