import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApiClientError,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../services/apiClient';
import * as authService from '../services/authService';
import { LoginInputDTO, PublicUserDTO, RegisterInputDTO } from '../types/api';
import { AuthContext } from './authContext';

function resolveSessionErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Não foi possível validar sua sessão. Tente novamente.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUserDTO | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isInitializing, setIsInitializing] = useState<boolean>(() => Boolean(getStoredToken()));
  const [sessionError, setSessionError] = useState<string | null>(null);

  const restoreSession = useCallback(async () => {
    const savedToken = getStoredToken();
    if (!savedToken) {
      setToken(null);
      setUser(null);
      setIsInitializing(false);
      return;
    }

    setIsInitializing(true);
    setSessionError(null);

    try {
      const currentUser = await authService.getCurrentUser(savedToken);
      setToken(savedToken);
      setUser(currentUser);
    } catch (err: unknown) {
      if (err instanceof ApiClientError && err.status === 401) {
        clearStoredToken();
        setToken(null);
        setUser(null);
      } else {
        setSessionError(resolveSessionErrorMessage(err));
      }
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (input: LoginInputDTO) => {
    const response = await authService.login(input);
    setStoredToken(response.token);
    setToken(response.token);
    setUser(response.user);
    setSessionError(null);
  }, []);

  const register = useCallback(async (input: RegisterInputDTO) => {
    const response = await authService.register(input);
    setStoredToken(response.token);
    setToken(response.token);
    setUser(response.user);
    setSessionError(null);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setSessionError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isInitializing,
      sessionError,
      login,
      register,
      logout,
      retrySession: restoreSession,
    }),
    [user, token, isInitializing, sessionError, login, register, logout, restoreSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
