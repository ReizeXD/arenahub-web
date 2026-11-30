import { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../../../shared/http/authMiddleware';
import { CreateBookingUseCase } from '../application/use-cases/CreateBookingUseCase';
import { ListUserBookingsUseCase } from '../application/use-cases/ListUserBookingsUseCase';
import { createBookingBodySchema } from './bookings.schemas';

export interface BookingsControllerDeps {
  createBookingUseCase: CreateBookingUseCase;
  listUserBookingsUseCase: ListUserBookingsUseCase;
}

export class BookingsController {
  constructor(private readonly deps: BookingsControllerDeps) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req as AuthenticatedRequest;
    const { courtId, start } = createBookingBodySchema.parse(req.body);
    const result = await this.deps.createBookingUseCase.execute({ courtId, userId, start });
    res.status(201).json(result);
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req as AuthenticatedRequest;
    const result = await this.deps.listUserBookingsUseCase.execute(userId);
    res.status(200).json(result);
  };
}
