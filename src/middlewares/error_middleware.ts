import { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

export const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError ? error.message : 'Internal server error';

  logger.error('Request failed', {
    message: error.message,
    stack: error.stack,
    method: req.method,
    url: req.originalUrl,
    userId: req.userId,
    statusCode,
  });

  res.status(statusCode).json({ error: message });
};