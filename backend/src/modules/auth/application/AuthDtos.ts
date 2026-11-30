import { PublicUserDTO } from '../domain/User';

export interface RegisterInputDTO {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInputDTO {
  email: string;
  password: string;
}

export interface AuthResponseDTO {
  token: string;
  user: PublicUserDTO;
}

export type { PublicUserDTO };
