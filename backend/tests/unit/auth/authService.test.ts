import { describe, expect, it } from 'vitest';
import { AuthService } from '../../../src/modules/auth/application/AuthService';
import {
  EmailAlreadyInUseError,
  InvalidCredentialsError,
  UnauthorizedError,
  ValidationDomainError,
} from '../../../src/modules/auth/domain/AuthErrors';
import { BcryptPasswordHasher } from '../../../src/modules/auth/infrastructure/BcryptPasswordHasher';
import { JwtTokenService } from '../../../src/modules/auth/infrastructure/JwtTokenService';
import { InMemoryUserRepository } from '../../support/InMemoryUserRepository';

function buildSut() {
  const userRepository = new InMemoryUserRepository();
  const passwordHasher = new BcryptPasswordHasher(4);
  const tokenService = new JwtTokenService('unit-test-secret', '1h');
  const authService = new AuthService({ userRepository, passwordHasher, tokenService });

  return { authService, userRepository, tokenService };
}

describe('AuthService', () => {
  it('registers a user, normalizes email, hashes password and returns JWT', async () => {
    const { authService, userRepository, tokenService } = buildSut();

    const result = await authService.register({
      fullName: '  Maria Silva  ',
      email: '  Maria@Exemplo.COM ',
      password: 'Password1',
    });

    expect(result.user).toEqual({
      id: expect.any(String),
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
    });
    expect('passwordHash' in result.user).toBe(false);
    expect(tokenService.verify(result.token)).toEqual({ userId: result.user.id });

    const stored = await userRepository.findByEmail('maria@exemplo.com');
    expect(stored?.passwordHash).not.toBe('Password1');
  });

  it('rejects duplicate email on register', async () => {
    const { authService } = buildSut();
    const payload = { fullName: 'Maria Silva', email: 'maria@exemplo.com', password: 'Password1' };

    await authService.register(payload);

    await expect(authService.register(payload)).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it.each([
    ['   ', 'maria@exemplo.com', 'Password1', 'Informe o nome completo.'],
    ['Maria Silva', 'email-invalido', 'Password1', 'Informe um e-mail válido.'],
    ['Maria Silva', 'maria@exemplo.com', 'Pass1', 'A senha precisa ter ao menos 8 caracteres'],
    ['Maria Silva', 'maria@exemplo.com', 'PasswordOnly', 'A senha precisa ter ao menos 8'],
    ['Maria Silva', 'maria@exemplo.com', '12345678', 'A senha precisa ter ao menos 8'],
  ])(
    'rejects invalid registration input (%s, %s)',
    async (fullName, email, password, expectedMessage) => {
      const { authService } = buildSut();

      const promise = authService.register({ fullName, email, password });
      await expect(promise).rejects.toBeInstanceOf(ValidationDomainError);
      await expect(promise).rejects.toThrow(expectedMessage);
    },
  );

  it('logs in with valid credentials and rejects wrong password or unknown email', async () => {
    const { authService } = buildSut();
    await authService.register({
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: 'Password1',
    });

    const logged = await authService.login({
      email: 'MARIA@EXEMPLO.COM',
      password: 'Password1',
    });
    expect(logged.user.email).toBe('maria@exemplo.com');
    expect(logged.token).toBeTruthy();

    await expect(
      authService.login({ email: 'maria@exemplo.com', password: 'WrongPassword1' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    await expect(
      authService.login({ email: 'naoexiste@exemplo.com', password: 'Password1' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('returns public user in getCurrentUser or throws UnauthorizedError if missing', async () => {
    const { authService } = buildSut();
    const created = await authService.register({
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: 'Password1',
    });

    const current = await authService.getCurrentUser(created.user.id);
    expect(current).toEqual(created.user);

    await expect(authService.getCurrentUser('non-existent-id')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});
