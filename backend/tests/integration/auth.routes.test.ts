import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createAuthModule } from '../../src/modules/auth/auth.module';
import { BcryptPasswordHasher } from '../../src/modules/auth/infrastructure/BcryptPasswordHasher';
import { JwtTokenService } from '../../src/modules/auth/infrastructure/JwtTokenService';
import { InMemoryUserRepository } from '../support/InMemoryUserRepository';

function createTestApp() {
  const { authRouter } = createAuthModule({
    userRepository: new InMemoryUserRepository(),
    passwordHasher: new BcryptPasswordHasher(4),
    tokenService: new JwtTokenService('integration-test-secret', '1h'),
  });

  return createApp({ authRouter });
}

describe('Auth HTTP endpoints (HU-01)', () => {
  it('POST /auth/register creates user (201) and rejects duplicate email (409)', async () => {
    const app = createTestApp();
    const payload = {
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: 'Password1',
    };

    const created = await request(app).post('/auth/register').send(payload);
    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      token: expect.any(String),
      user: {
        id: expect.any(String),
        fullName: 'Maria Silva',
        email: 'maria@exemplo.com',
      },
    });

    const duplicate = await request(app).post('/auth/register').send(payload);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toEqual({
      error: {
        code: 'EMAIL_ALREADY_IN_USE',
        message: 'Este e-mail já está cadastrado.',
      },
    });
  });

  it('POST /auth/register returns 400 VALIDATION_ERROR for invalid body', async () => {
    const app = createTestApp();

    const response = await request(app).post('/auth/register').send({
      fullName: '',
      email: 'not-an-email',
      password: '123',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /auth/login authenticates (200) and rejects invalid credentials (401)', async () => {
    const app = createTestApp();
    await request(app).post('/auth/register').send({
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: 'Password1',
    });

    const success = await request(app).post('/auth/login').send({
      email: 'maria@exemplo.com',
      password: 'Password1',
    });
    expect(success.status).toBe(200);
    expect(success.body.token).toEqual(expect.any(String));
    expect(success.body.user.email).toBe('maria@exemplo.com');

    const failed = await request(app).post('/auth/login').send({
      email: 'maria@exemplo.com',
      password: 'WrongPassword1',
    });
    expect(failed.status).toBe(401);
    expect(failed.body).toEqual({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'E-mail ou senha incorretos.',
      },
    });
  });

  it('GET /auth/me returns user with valid Bearer token and 401 otherwise', async () => {
    const app = createTestApp();
    const registerRes = await request(app).post('/auth/register').send({
      fullName: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: 'Password1',
    });
    const token = registerRes.body.token as string;

    const meSuccess = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);
    expect(meSuccess.status).toBe(200);
    expect(meSuccess.body).toEqual({ user: registerRes.body.user });

    const missingHeader = await request(app).get('/auth/me');
    expect(missingHeader.status).toBe(401);
    expect(missingHeader.body).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Autenticação obrigatória.' },
    });

    const invalidToken = await request(app)
      .get('/auth/me')
      .set('Authorization', 'Bearer invalid.token.value');
    expect(invalidToken.status).toBe(401);
    expect(invalidToken.body.error.code).toBe('UNAUTHORIZED');
  });
});
