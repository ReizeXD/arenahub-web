import { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../../../shared/http/authMiddleware';
import { CreateCourtUseCase } from '../application/use-cases/CreateCourtUseCase';
import { GetCourtAvailabilityUseCase } from '../application/use-cases/GetCourtAvailabilityUseCase';
import { GetCourtByIdUseCase } from '../application/use-cases/GetCourtByIdUseCase';
import { ListCourtsUseCase } from '../application/use-cases/ListCourtsUseCase';
import { ListOwnerCourtsUseCase } from '../application/use-cases/ListOwnerCourtsUseCase';
import {
  availabilityQuerySchema,
  courtIdParamSchema,
  createCourtBodySchema,
  listCourtsQuerySchema,
} from './courts.schemas';

export interface CourtsControllerDeps {
  listCourtsUseCase: ListCourtsUseCase;
  getCourtByIdUseCase: GetCourtByIdUseCase;
  getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase;
  listOwnerCourtsUseCase: ListOwnerCourtsUseCase;
  createCourtUseCase: CreateCourtUseCase;
}

export class CourtsController {
  constructor(private readonly deps: CourtsControllerDeps) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { sport, q } = listCourtsQuerySchema.parse(req.query);
    const result = await this.deps.listCourtsUseCase.execute({ sport, query: q });
    res.status(200).json(result);
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req as AuthenticatedRequest;
    const result = await this.deps.listOwnerCourtsUseCase.execute(userId);
    res.status(200).json(result);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req as AuthenticatedRequest;
    const body = createCourtBodySchema.parse(req.body);
    const result = await this.deps.createCourtUseCase.execute({
      ...body,
      ownerId: userId,
    });
    res.status(201).json(result);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = courtIdParamSchema.parse(req.params);
    const result = await this.deps.getCourtByIdUseCase.execute(id);
    res.status(200).json(result);
  };

  availability = async (req: Request, res: Response): Promise<void> => {
    const { id } = courtIdParamSchema.parse(req.params);
    const { date } = availabilityQuerySchema.parse(req.query);
    const result = await this.deps.getCourtAvailabilityUseCase.execute({ courtId: id, date });
    res.status(200).json(result);
  };
}
