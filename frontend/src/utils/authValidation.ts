import { LoginInputDTO, RegisterInputDTO } from '../types/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function validateLoginFields(input: LoginInputDTO): string | null {
  const email = input.email.trim();
  if (!EMAIL_PATTERN.test(email)) {
    return 'Informe um e-mail válido.';
  }

  if (!input.password) {
    return 'Informe sua senha.';
  }

  return null;
}

export function validateRegisterFields(input: RegisterInputDTO): string | null {
  if (!input.fullName.trim()) {
    return 'Informe seu nome completo.';
  }

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return 'Informe um e-mail válido.';
  }

  const hasMinLength = input.password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(input.password);
  const hasDigit = /\d/.test(input.password);

  if (!hasMinLength || !hasLetter || !hasDigit) {
    return 'A senha precisa ter ao menos 8 caracteres, com letra e número.';
  }

  return null;
}
