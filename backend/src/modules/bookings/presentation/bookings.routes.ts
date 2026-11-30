import { RequestHandler, Router } from 'express';
import { asyncHandler } from '../../../shared/http/asyncHandler';
import { BookingsController } from './bookings.controller';

export function createBookingsRouter(
  controller: BookingsController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.post('/bookings', authMiddleware, asyncHandler(controller.create));
  router.get('/bookings/me', authMiddleware, asyncHandler(controller.listMine));

  return router;
}
