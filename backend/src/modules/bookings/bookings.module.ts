import { RequestHandler, Router } from 'express';
import { env } from '../../config/env';
import { createAuthMiddleware } from '../../shared/http/authMiddleware';
import { prisma } from '../../shared/prisma';
import { JwtTokenService } from '../auth/infrastructure/JwtTokenService';
import { CreateBookingUseCase } from './application/use-cases/CreateBookingUseCase';
import { ListUserBookingsUseCase } from './application/use-cases/ListUserBookingsUseCase';
import { BookingCourtReader } from './domain/BookingCourtReader';
import { BookingRepository } from './domain/BookingRepository';
import { PrismaBookingCourtReader } from './infrastructure/PrismaBookingCourtReader';
import { PrismaBookingRepository } from './infrastructure/PrismaBookingRepository';
import { BookingsController } from './presentation/bookings.controller';
import { createBookingsRouter } from './presentation/bookings.routes';

export interface BookingsModuleOverrides {
  bookingRepository?: BookingRepository;
  courtReader?: BookingCourtReader;
  authMiddleware?: RequestHandler;
  clock?: () => Date;
}

export interface BookingsModule {
  bookingsRouter: Router;
  bookingRepository: BookingRepository;
}

export function createBookingsModule(overrides?: BookingsModuleOverrides): BookingsModule {
  const bookingRepository = overrides?.bookingRepository ?? new PrismaBookingRepository(prisma);
  const courtReader = overrides?.courtReader ?? new PrismaBookingCourtReader(prisma);
  const authMiddleware =
    overrides?.authMiddleware ??
    createAuthMiddleware(new JwtTokenService(env.jwtSecret, env.jwtExpiresIn));

  const createBookingUseCase = new CreateBookingUseCase({
    bookingRepository,
    courtReader,
    clock: overrides?.clock,
  });

  const listUserBookingsUseCase = new ListUserBookingsUseCase({
    bookingRepository,
    clock: overrides?.clock,
  });

  const controller = new BookingsController({
    createBookingUseCase,
    listUserBookingsUseCase,
  });

  const bookingsRouter = createBookingsRouter(controller, authMiddleware);

  return { bookingsRouter, bookingRepository };
}
