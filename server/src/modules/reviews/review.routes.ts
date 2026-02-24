import { Router } from 'express';
import { listReviews, createReviewHandler, updateReviewHandler, deleteReviewHandler } from './review.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { createReviewSchema, updateReviewSchema } from './review.schema';

const router = Router();

// Nested under events: /api/events/:eventId/reviews
router.get('/events/:eventId/reviews', requireAuth, listReviews);
router.post('/events/:eventId/reviews', requireAuth, validate(createReviewSchema), createReviewHandler);

// Direct review operations
router.put('/:id', requireAuth, validate(updateReviewSchema), updateReviewHandler);
router.delete('/:id', requireAuth, deleteReviewHandler);

export default router;
