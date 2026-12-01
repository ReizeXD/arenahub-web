import { RequestHandler, Router } from 'express';
import { env } from '../../config/env';
import { createAuthMiddleware } from '../../shared/http/authMiddleware';
import { prisma } from '../../shared/prisma';
import { AuthService, AuthServiceDeps } from './application/AuthService';
import { TokenService } from './domain/TokenService';
import { BcryptPasswordHasher } from './infrastructure/BcryptPasswordHasher';
import { JwtTokenService } from './infrastructure/JwtTokenService';
import { PrismaUserRepository } from './infrastructure/PrismaUserRepository';
import { AuthController } from './presentation/auth.controller';
import { createAuthRouter } from './presentation/auth.routes';

export interface AuthModule {
  authRouter: Router;
  authMiddleware: RequestHandler;
  tokenService: TokenService;
}

export function createAuthModule(overrides?: Partial<AuthServiceDeps>): AuthModule {
  const userRepository = overrides?.userRepository ?? new PrismaUserRepository(prisma);
  const passwordHasher = overrides?.passwordHasher ?? new BcryptPasswordHasher();
  const tokenService =
    overrides?.tokenService ?? new JwtTokenService(env.jwtSecret, env.jwtExpiresIn);

  const authService = new AuthService({
    userRepository,
    passwordHasher,
    tokenService,
  });

  const controller = new AuthController(authService);
  const authMiddleware = createAuthMiddleware(tokenService);
  const authRouter = createAuthRouter(controller, authMiddleware);

  return { authRouter, authMiddleware, tokenService };
}
