import { RequestHandler } from 'express';
import { UnauthorizedError } from '../utils/errors';

export const userIdMiddleware: RequestHandler = (req, _res, next) => {
  const userId = req.header('X-User-Id')?.trim();
  if (!userId) {
    return next(new UnauthorizedError('Missing X-User-Id header'));
  }
  req.userId = userId;
  next();
};