import cors from 'cors';
import express, { Express, Router } from 'express';
import { env } from './config/env';
import { createAuthModule } from './modules/auth/auth.module';
import { createCourtsModule } from './modules/courts/courts.module';
import { healthRouter } from './modules/health/health.routes';
import { errorMiddleware } from './shared/http/errorMiddleware';

export interface AppModules {
  authRouter?: Router;
  courtsRouter?: Router;
}

export function createApp(modules?: AppModules): Express {
  const app = express();
  const authRouter = modules?.authRouter ?? createAuthModule().authRouter;
  const courtsRouter = modules?.courtsRouter ?? createCourtsModule().courtsRouter;

  app.use(
    cors({
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json());
  app.use(healthRouter);
  app.use(authRouter);
  app.use(courtsRouter);
  app.use(errorMiddleware);

  return app;
}
