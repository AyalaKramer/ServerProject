import express from 'express';
import type { Db } from 'mongodb';
import { userIdMiddleware } from './middlewares/user-id_middleware';
import { errorMiddleware } from './middlewares/error_middleware';

export const createApp = (database: Db) => {
  const app = express();
  app.locals.database = database;
  app.use(express.json());
  app.use(userIdMiddleware);

  // כאן יתווספו ה-routers

  app.use(errorMiddleware);
  return app;
};