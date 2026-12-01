import cors from 'cors';
import express, { Express, Router } from 'express';
import { env } from './config/env';
import { createAuthModule } from './modules/auth/auth.module';
import { createBookingsModule } from './modules/bookings/bookings.module';
import { createCourtsModule } from './modules/courts/courts.module';
import { healthRouter } from './modules/health/health.routes';
import { errorMiddleware } from './shared/http/errorMiddleware';

export interface AppModules {
  authRouter?: Router;
  courtsRouter?: Router;
  bookingsRouter?: Router;
}

export function createApp(modules?: AppModules): Express {
  const app = express();
  const defaultAuth = createAuthModule();
  const authRouter = modules?.authRouter ?? defaultAuth.authRouter;
  const courtsRouter =
    modules?.courtsRouter ??
    createCourtsModule({ authMiddleware: defaultAuth.authMiddleware }).courtsRouter;
  const bookingsRouter =
    modules?.bookingsRouter ??
    createBookingsModule({ authMiddleware: defaultAuth.authMiddleware }).bookingsRouter;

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
  app.use(bookingsRouter);
  app.use(errorMiddleware);

  return app;
}
