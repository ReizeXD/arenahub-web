import { CreateUserDTO, User } from './User';

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: CreateUserDTO): Promise<User>;
}
