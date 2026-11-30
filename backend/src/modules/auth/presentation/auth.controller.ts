import { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../../../shared/http/authMiddleware';
import { AuthService } from '../application/AuthService';
import { loginSchema, registerSchema } from './auth.schemas';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const input = registerSchema.parse(req.body);
    const result = await this.authService.register(input);
    res.status(201).json(result);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const input = loginSchema.parse(req.body);
    const result = await this.authService.login(input);
    res.status(200).json(result);
  };

  me = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req as AuthenticatedRequest;
    const user = await this.authService.getCurrentUser(userId);
    res.status(200).json({ user });
  };
}
