import { ValidationDomainError } from './AuthErrors';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicUserDTO {
  id: string;
  fullName: string;
  email: string;
}

export type PublicUser = PublicUserDTO;

export interface CreateUserDTO {
  fullName: string;
  email: string;
  passwordHash: string;
}

export type CreateUserRecord = CreateUserDTO;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toPublicUserDTO(user: User): PublicUserDTO {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
  };
}

export const toPublicUser = toPublicUserDTO;

export function validateFullName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) {
    throw new ValidationDomainError('Informe o nome completo.');
  }
  return trimmed;
}

export function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new ValidationDomainError('Informe um e-mail válido.');
  }
  return normalized;
}

export function validatePasswordStrength(password: string): void {
  const hasMinLength = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /\d/.test(password);

  if (!hasMinLength || !hasLetter || !hasDigit) {
    throw new ValidationDomainError(
      'A senha precisa ter ao menos 8 caracteres, com letra e número.',
    );
  }
}
