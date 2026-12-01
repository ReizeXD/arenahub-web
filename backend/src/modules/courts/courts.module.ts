import { RequestHandler, Router } from 'express';
import { env } from '../../config/env';
import { createAuthMiddleware } from '../../shared/http/authMiddleware';
import { prisma } from '../../shared/prisma';
import { JwtTokenService } from '../auth/infrastructure/JwtTokenService';
import { CreateCourtUseCase } from './application/use-cases/CreateCourtUseCase';
import { DeleteCourtUseCase } from './application/use-cases/DeleteCourtUseCase';
import { GetCourtAvailabilityUseCase } from './application/use-cases/GetCourtAvailabilityUseCase';
import { GetCourtByIdUseCase } from './application/use-cases/GetCourtByIdUseCase';
import { ListCourtsUseCase } from './application/use-cases/ListCourtsUseCase';
import { ListOwnerCourtsUseCase } from './application/use-cases/ListOwnerCourtsUseCase';
import { UpdateCourtUseCase } from './application/use-cases/UpdateCourtUseCase';
import { CourtBookedSlotReader } from './domain/CourtBookedSlotReader';
import { CourtRepository } from './domain/CourtRepository';
import { PrismaCourtBookedSlotReader } from './infrastructure/PrismaCourtBookedSlotReader';
import { PrismaCourtRepository } from './infrastructure/PrismaCourtRepository';
import { CourtsController } from './presentation/courts.controller';
import { createCourtsRouter } from './presentation/courts.routes';

export interface CourtsModuleOverrides {
  courtRepository?: CourtRepository;
  bookedSlotReader?: CourtBookedSlotReader;
  authMiddleware?: RequestHandler;
  clock?: () => Date;
}

export interface CourtsModule {
  courtsRouter: Router;
  courtRepository: CourtRepository;
}

export function createCourtsModule(overrides?: CourtsModuleOverrides): CourtsModule {
  const courtRepository = overrides?.courtRepository ?? new PrismaCourtRepository(prisma);
  const bookedSlotReader = overrides?.bookedSlotReader ?? new PrismaCourtBookedSlotReader(prisma);
  const authMiddleware =
    overrides?.authMiddleware ??
    createAuthMiddleware(new JwtTokenService(env.jwtSecret, env.jwtExpiresIn));

  const listCourtsUseCase = new ListCourtsUseCase({ courtRepository });
  const getCourtByIdUseCase = new GetCourtByIdUseCase({ courtRepository });
  const getCourtAvailabilityUseCase = new GetCourtAvailabilityUseCase({
    courtRepository,
    bookedSlotReader,
    clock: overrides?.clock,
  });
  const listOwnerCourtsUseCase = new ListOwnerCourtsUseCase({ courtRepository });
  const createCourtUseCase = new CreateCourtUseCase({ courtRepository });
  const updateCourtUseCase = new UpdateCourtUseCase({ courtRepository });
  const deleteCourtUseCase = new DeleteCourtUseCase({ courtRepository });

  const controller = new CourtsController({
    listCourtsUseCase,
    getCourtByIdUseCase,
    getCourtAvailabilityUseCase,
    listOwnerCourtsUseCase,
    createCourtUseCase,
    updateCourtUseCase,
    deleteCourtUseCase,
  });

  const courtsRouter = createCourtsRouter(controller, authMiddleware);

  return { courtsRouter, courtRepository };
}
