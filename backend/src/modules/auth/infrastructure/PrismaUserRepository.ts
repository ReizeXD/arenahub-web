import { Prisma, PrismaClient } from '@prisma/client';
import { EmailAlreadyInUseError } from '../domain/AuthErrors';
import { CreateUserRecord, User } from '../domain/User';
import { UserRepository } from '../domain/UserRepository';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create(data: CreateUserRecord): Promise<User> {
    try {
      return await this.prisma.user.create({ data });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new EmailAlreadyInUseError();
      }
      throw error;
    }
  }
}
