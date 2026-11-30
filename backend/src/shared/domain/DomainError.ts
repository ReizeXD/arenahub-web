export interface DomainErrorOptions {
  code: string;
  message: string;
  statusCode: number;
}

export class DomainError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor({ code, message, statusCode }: DomainErrorOptions) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
  }
}
