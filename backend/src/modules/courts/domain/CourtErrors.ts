import { DomainError } from '../../../shared/domain/DomainError';

export class CourtNotFoundError extends DomainError {
  constructor() {
    super({
      code: 'COURT_NOT_FOUND',
      message: 'Quadra não encontrada.',
      statusCode: 404,
    });
  }
}

export class InvalidAvailabilityDateError extends DomainError {
  constructor() {
    super({
      code: 'VALIDATION_ERROR',
      message: 'Informe uma data válida no formato YYYY-MM-DD.',
      statusCode: 400,
    });
  }
}

export class InvalidCourtDataError extends DomainError {
  constructor(message = 'Dados da quadra inválidos.') {
    super({
      code: 'INVALID_COURT_DATA',
      message,
      statusCode: 422,
    });
  }
}
