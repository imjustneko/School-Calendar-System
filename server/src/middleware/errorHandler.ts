import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { logger } from '../config/logger';
import { sendError } from '../utils/response';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Prisma specific errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      sendError(res, 'Resource already exists (duplicate)', 409);
      return;
    }
    if (err.code === 'P2025') {
      sendError(res, 'Resource not found', 404);
      return;
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    sendError(res, 'Invalid data provided', 400);
    return;
  }

  // Custom app errors
  if (err.message.includes('not found') || err.message.includes('Not found')) {
    sendError(res, err.message, 404);
    return;
  }

  if (err.message.includes('Unauthorized') || err.message.includes('not authorized')) {
    sendError(res, err.message, 403);
    return;
  }

  if (err.message.includes('already')) {
    sendError(res, err.message, 409);
    return;
  }

  // Generic error
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  sendError(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    statusCode
  );
};

export const notFoundHandler = (req: Request, res: Response): void => {
  sendError(res, `Route ${req.method} ${req.path} not found`, 404);
};
