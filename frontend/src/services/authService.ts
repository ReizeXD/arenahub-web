import {
  AuthResponseDTO,
  LoginInputDTO,
  MeResponseDTO,
  PublicUserDTO,
  RegisterInputDTO,
} from '../types/api';
import { apiRequest } from './apiClient';

export async function register(input: RegisterInputDTO): Promise<AuthResponseDTO> {
  return apiRequest<AuthResponseDTO>('/auth/register', {
    method: 'POST',
    body: input,
  });
}

export async function login(input: LoginInputDTO): Promise<AuthResponseDTO> {
  return apiRequest<AuthResponseDTO>('/auth/login', {
    method: 'POST',
    body: input,
  });
}

export async function getCurrentUser(token: string): Promise<PublicUserDTO> {
  const data = await apiRequest<MeResponseDTO>('/auth/me', {
    method: 'GET',
    token,
  });
  return data.user;
}
