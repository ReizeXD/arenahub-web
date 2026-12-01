import { createContext, useContext } from 'react';
import { AppMode } from '../types/api';

export interface AppModeContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  toggleMode: () => void;
}

export const AppModeContext = createContext<AppModeContextValue | null>(null);

export function useAppMode(): AppModeContextValue {
  const context = useContext(AppModeContext);
  if (!context) {
    throw new Error('useAppMode deve ser usado dentro de AppModeProvider.');
  }
  return context;
}
