import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UnauthorizedError } from '../../modules/auth/domain/AuthErrors';
import { TokenService } from '../../modules/auth/domain/TokenService';

export interface AuthenticatedRequest extends Request {
  userId: string;
}

export function createAuthMiddleware(tokenService: TokenService): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      next(new UnauthorizedError());
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    const payload = token ? tokenService.verify(token) : null;
    if (!payload) {
      next(new UnauthorizedError());
      return;
    }

    (req as AuthenticatedRequest).userId = payload.userId;
    next();
  };
}
