import { randomUUID } from 'node:crypto';
import { EmailAlreadyInUseError } from '../../src/modules/auth/domain/AuthErrors';
import { CreateUserRecord, User } from '../../src/modules/auth/domain/User';
import { UserRepository } from '../../src/modules/auth/domain/UserRepository';

export class InMemoryUserRepository implements UserRepository {
  private readonly users: User[] = [];

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async create(data: CreateUserRecord): Promise<User> {
    const duplicate = await this.findByEmail(data.email);
    if (duplicate) {
      throw new EmailAlreadyInUseError();
    }

    const now = new Date();
    const user: User = {
      id: randomUUID(),
      fullName: data.fullName,
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: now,
      updatedAt: now,
    };

    this.users.push(user);
    return user;
  }
}
