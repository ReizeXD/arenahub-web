import {
  EmailAlreadyInUseError,
  InvalidCredentialsError,
  UnauthorizedError,
} from '../domain/AuthErrors';
import { PasswordHasher } from '../domain/PasswordHasher';
import { TokenService } from '../domain/TokenService';
import {
  PublicUser,
  normalizeEmail,
  toPublicUser,
  validateFullName,
  validatePasswordStrength,
} from '../domain/User';
import { UserRepository } from '../domain/UserRepository';
import { AuthResponse, LoginInput, RegisterInput } from './AuthDtos';

export interface AuthServiceDeps {
  userRepository: UserRepository;
  passwordHasher: PasswordHasher;
  tokenService: TokenService;
}

export class AuthService {
  constructor(private readonly deps: AuthServiceDeps) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const fullName = validateFullName(input.fullName);
    const email = normalizeEmail(input.email);
    validatePasswordStrength(input.password);

    const existing = await this.deps.userRepository.findByEmail(email);
    if (existing) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await this.deps.passwordHasher.hash(input.password);
    const user = await this.deps.userRepository.create({ fullName, email, passwordHash });
    const token = this.deps.tokenService.sign({ userId: user.id });

    return { token, user: toPublicUser(user) };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const email = normalizeEmail(input.email);
    const user = await this.deps.userRepository.findByEmail(email);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    const matches = await this.deps.passwordHasher.compare(input.password, user.passwordHash);
    if (!matches) {
      throw new InvalidCredentialsError();
    }

    const token = this.deps.tokenService.sign({ userId: user.id });
    return { token, user: toPublicUser(user) };
  }

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await this.deps.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError();
    }
    return toPublicUser(user);
  }
}
