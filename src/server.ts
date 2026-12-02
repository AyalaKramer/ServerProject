import 'dotenv/config';
import config from 'config';
import { MongoClient } from 'mongodb';
import { createApp } from './app';
import { logger } from './utils/logger';

const start = async () => {
  const port = config.get<number>('server.port');
  const uri = config.get<string>('db.uri');
  const dbName = config.get<string>('db.name');

  const client = new MongoClient(uri);
  await client.connect();
  const database = client.db(dbName);
  logger.info('Connected to MongoDB', { dbName });

  createApp(database).listen(port, () => {
    logger.info('Server started', { port });
  });
};

start().catch((error) => {
  logger.error('Failed to start server', { message: error.message, stack: error.stack });
  process.exit(1);
});