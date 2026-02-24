import { Request, Response, NextFunction } from 'express';
import {
  createReview, getReviewsForEvent, updateReview, deleteReview,
} from './review.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';

export const listReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const reviews = await getReviewsForEvent(req.params.eventId);
    sendSuccess(res, reviews);
  } catch (err) { next(err); }
};

export const createReviewHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const review = await createReview(req.params.eventId, req.user!.userId, req.body);
    sendCreated(res, review, 'Review posted successfully');
  } catch (err) { next(err); }
};

export const updateReviewHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const review = await updateReview(req.params.id, req.user!.userId, req.user!.role, req.body);
    sendSuccess(res, review, 'Review updated');
  } catch (err) { next(err); }
};

export const deleteReviewHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await deleteReview(req.params.id, req.user!.userId, req.user!.role);
    sendNoContent(res);
  } catch (err) { next(err); }
};
