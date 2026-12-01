import { RequestHandler, Router } from 'express';
import { asyncHandler } from '../../../shared/http/asyncHandler';
import { AuthController } from './auth.controller';

export function createAuthRouter(
  controller: AuthController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.post('/auth/register', asyncHandler(controller.register));
  router.post('/auth/login', asyncHandler(controller.login));
  router.get('/auth/me', authMiddleware, asyncHandler(controller.me));

  return router;
}
