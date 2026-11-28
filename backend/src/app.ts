import cors from 'cors';
import express, { Express } from 'express';
import { env } from './config/env';
import { healthRouter } from './modules/health/health.routes';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json());
  app.use(healthRouter);

  return app;
}
