import { createContext, useContext } from 'react';
import { LoginInputDTO, PublicUserDTO, RegisterInputDTO } from '../types/api';

export interface AuthContextValue {
  user: PublicUserDTO | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionError: string | null;
  login: (input: LoginInputDTO) => Promise<void>;
  register: (input: RegisterInputDTO) => Promise<void>;
  logout: () => void;
  retrySession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
}
