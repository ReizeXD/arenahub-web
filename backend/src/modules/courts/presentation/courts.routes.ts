import { RequestHandler, Router } from 'express';
import { asyncHandler } from '../../../shared/http/asyncHandler';
import { CourtsController } from './courts.controller';

export function createCourtsRouter(
  controller: CourtsController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.get('/courts', asyncHandler(controller.list));
  router.get('/courts/mine', authMiddleware, asyncHandler(controller.listMine));
  router.post('/courts', authMiddleware, asyncHandler(controller.create));
  router.put('/courts/:id', authMiddleware, asyncHandler(controller.update));
  router.delete('/courts/:id', authMiddleware, asyncHandler(controller.remove));
  router.get('/courts/:id/availability', asyncHandler(controller.availability));
  router.get('/courts/:id', asyncHandler(controller.getById));

  return router;
}
