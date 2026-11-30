import { PublicUserDTO } from '../domain/User';

export interface RegisterInputDTO {
  fullName: string;
  email: string;
  password: string;
}

export type RegisterInput = RegisterInputDTO;

export interface LoginInputDTO {
  email: string;
  password: string;
}

export type LoginInput = LoginInputDTO;

export interface AuthResponseDTO {
  token: string;
  user: PublicUserDTO;
}

export type AuthResponse = AuthResponseDTO;
export type { PublicUserDTO };
