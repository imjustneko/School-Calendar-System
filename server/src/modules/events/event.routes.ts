import { Router } from 'express';
import {
  listEvents, getEvent, createEventHandler, updateEventHandler, deleteEventHandler,
  joinEventHandler, leaveEventHandler, getAttendeesHandler,
  getMyEventsHandler, getEventStatsHandler,
} from './event.controller';
import { requireAuth, requireAdmin, optionalAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { createEventSchema, updateEventSchema } from './event.schema';

const router = Router();

// Public/optional auth
router.get('/', optionalAuth, listEvents);
router.get('/my-events', requireAuth, getMyEventsHandler);
router.get('/:id', optionalAuth, getEvent);
router.get('/:id/attendees', requireAuth, requireAdmin, getAttendeesHandler);
router.get('/:id/stats', requireAuth, requireAdmin, getEventStatsHandler);

// Auth required - join/leave
router.post('/:id/join', requireAuth, joinEventHandler);
router.delete('/:id/join', requireAuth, leaveEventHandler);

// Admin only
router.post('/', requireAuth, requireAdmin, validate(createEventSchema), createEventHandler);
router.put('/:id', requireAuth, requireAdmin, validate(updateEventSchema), updateEventHandler);
router.delete('/:id', requireAuth, requireAdmin, deleteEventHandler);

export default router;
