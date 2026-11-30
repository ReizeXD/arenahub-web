import { Router } from 'express';
import { prisma } from '../../shared/prisma';
import { GetCourtAvailabilityUseCase } from './application/use-cases/GetCourtAvailabilityUseCase';
import { GetCourtByIdUseCase } from './application/use-cases/GetCourtByIdUseCase';
import { ListCourtsUseCase } from './application/use-cases/ListCourtsUseCase';
import { CourtBookedSlotReader } from './domain/CourtBookedSlotReader';
import { CourtRepository } from './domain/CourtRepository';
import { PrismaCourtBookedSlotReader } from './infrastructure/PrismaCourtBookedSlotReader';
import { PrismaCourtRepository } from './infrastructure/PrismaCourtRepository';
import { CourtsController } from './presentation/courts.controller';
import { createCourtsRouter } from './presentation/courts.routes';

export interface CourtsModuleOverrides {
  courtRepository?: CourtRepository;
  bookedSlotReader?: CourtBookedSlotReader;
  clock?: () => Date;
}

export interface CourtsModule {
  courtsRouter: Router;
  courtRepository: CourtRepository;
}

export function createCourtsModule(overrides?: CourtsModuleOverrides): CourtsModule {
  const courtRepository = overrides?.courtRepository ?? new PrismaCourtRepository(prisma);
  const bookedSlotReader = overrides?.bookedSlotReader ?? new PrismaCourtBookedSlotReader(prisma);

  const listCourtsUseCase = new ListCourtsUseCase({ courtRepository });
  const getCourtByIdUseCase = new GetCourtByIdUseCase({ courtRepository });
  const getCourtAvailabilityUseCase = new GetCourtAvailabilityUseCase({
    courtRepository,
    bookedSlotReader,
    clock: overrides?.clock,
  });

  const controller = new CourtsController({
    listCourtsUseCase,
    getCourtByIdUseCase,
    getCourtAvailabilityUseCase,
  });

  const courtsRouter = createCourtsRouter(controller);

  return { courtsRouter, courtRepository };
}
