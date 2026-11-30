import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/asyncHandler';
import { CourtsController } from './courts.controller';

export function createCourtsRouter(controller: CourtsController): Router {
  const router = Router();

  router.get('/courts', asyncHandler(controller.list));
  // Nota (AGENTS.md / api-contract): GET /courts/mine (HU-05) deve ser registrada antes de /courts/:id.
  router.get('/courts/:id/availability', asyncHandler(controller.availability));
  router.get('/courts/:id', asyncHandler(controller.getById));

  return router;
}
