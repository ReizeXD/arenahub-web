import { DomainError } from '../../../shared/domain/DomainError';

export class BookingCourtNotFoundError extends DomainError {
  constructor() {
    super({
      code: 'COURT_NOT_FOUND',
      message: 'Quadra não encontrada.',
      statusCode: 404,
    });
  }
}

export class InvalidBookingStartError extends DomainError {
  constructor() {
    super({
      code: 'VALIDATION_ERROR',
      message: 'Informe uma data/hora inicial válida no formato ISO 8601.',
      statusCode: 400,
    });
  }
}

export class SlotInThePastError extends DomainError {
  constructor() {
    super({
      code: 'SLOT_IN_THE_PAST',
      message: 'Escolha um horário que ainda não passou.',
      statusCode: 422,
    });
  }
}

export class OutsideOperatingHoursError extends DomainError {
  constructor() {
    super({
      code: 'OUTSIDE_OPERATING_HOURS',
      message: 'A quadra não abre neste horário.',
      statusCode: 422,
    });
  }
}

export class SlotUnavailableError extends DomainError {
  constructor() {
    super({
      code: 'SLOT_UNAVAILABLE',
      message: 'Este horário já foi reservado.',
      statusCode: 409,
    });
  }
}
