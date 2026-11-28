import { Router, Request, Response } from 'express';
import { prisma } from '../../shared/prisma';

export const healthRouter = Router();

healthRouter.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'ok',
      api: 'ok',
      database: 'ok',
    });
  } catch {
    res.status(503).json({
      status: 'error',
      api: 'ok',
      database: 'unavailable',
    });
  }
});
