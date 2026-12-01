import { ApiErrorBodyDTO } from '../types/api';

export const TOKEN_STORAGE_KEY = 'arenahub_token';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string;
  auth?: boolean;
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Storage indisponível (modo privado restritivo); mantém apenas em memória.
  }
}

export function clearStoredToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Storage indisponível; nada a limpar.
  }
}

export function getApiBaseUrl(): string {
  const baseUrl = (import.meta.env.VITE_API_URL?.trim() ?? '').replace(/\/+$/, '');
  if (!baseUrl) {
    throw new ApiClientError(
      0,
      'CONFIG_ERROR',
      'Variável de ambiente VITE_API_URL não configurada.',
    );
  }
  return baseUrl;
}

function buildHeaders(options: ApiRequestOptions): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const resolvedToken = options.token ?? (options.auth ? getStoredToken() : null);
  if (resolvedToken) {
    headers.Authorization = `Bearer ${resolvedToken}`;
  }

  return headers;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function buildHttpError(status: number, payload: unknown): ApiClientError {
  const errorBody = payload as ApiErrorBodyDTO | null;
  const code = errorBody?.error?.code ?? 'HTTP_ERROR';
  const message =
    errorBody?.error?.message ?? 'Não foi possível concluir a requisição. Tente novamente.';
  return new ApiClientError(status, code, message);
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const method = options.method ?? 'GET';
  const headers = buildHeaders(options);

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Não foi possível conectar ao servidor. Tente novamente em instantes.',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await parseJsonSafe(response);
  if (!response.ok) {
    throw buildHttpError(response.status, payload);
  }

  return payload as T;
}
