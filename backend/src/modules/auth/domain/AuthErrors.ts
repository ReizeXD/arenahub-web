import { DomainError } from '../../../shared/domain/DomainError';

export class ValidationDomainError extends DomainError {
  constructor(message: string) {
    super({ code: 'VALIDATION_ERROR', message, statusCode: 400 });
  }
}

export class EmailAlreadyInUseError extends DomainError {
  constructor() {
    super({
      code: 'EMAIL_ALREADY_IN_USE',
      message: 'Este e-mail já está cadastrado.',
      statusCode: 409,
    });
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super({
      code: 'INVALID_CREDENTIALS',
      message: 'E-mail ou senha incorretos.',
      statusCode: 401,
    });
  }
}

export class UnauthorizedError extends DomainError {
  constructor() {
    super({
      code: 'UNAUTHORIZED',
      message: 'Autenticação obrigatória.',
      statusCode: 401,
    });
  }
}
