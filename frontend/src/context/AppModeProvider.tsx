import { ReactNode, useCallback, useMemo, useState } from 'react';
import { AppMode } from '../types/api';
import { AppModeContext } from './appModeContext';

const MODE_STORAGE_KEY = 'arenahub_mode';

function readStoredMode(): AppMode {
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    return saved === 'owner' ? 'owner' : 'athlete';
  } catch {
    return 'athlete';
  }
}

function saveMode(mode: AppMode): void {
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Storage indisponível; mantém estado apenas em memória.
  }
}

export function AppModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(readStoredMode);

  const setMode = useCallback((nextMode: AppMode) => {
    saveMode(nextMode);
    setModeState(nextMode);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((previous) => {
      const nextMode: AppMode = previous === 'athlete' ? 'owner' : 'athlete';
      saveMode(nextMode);
      return nextMode;
    });
  }, []);

  const value = useMemo(() => ({ mode, setMode, toggleMode }), [mode, setMode, toggleMode]);

  return <AppModeContext.Provider value={value}>{children}</AppModeContext.Provider>;
}
