import { useEffect, useState } from 'react';

export interface LoadingStateProps {
  message?: string;
  compact?: boolean;
}

export function LoadingState({ message = 'Carregando...', compact = false }: LoadingStateProps) {
  const [showColdStartHint, setShowColdStartHint] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowColdStartHint(true);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, []);

  const className = compact ? 'loading-state loading-state--compact' : 'loading-state';

  return (
    <div className={className} role="status" aria-live="polite">
      <div className="loading-state-row">
        <span className="spinner" aria-hidden="true" />
        <p className="loading-message">{message}</p>
      </div>
      {showColdStartHint && (
        <p className="cold-start-note">
          Conectando ao servidor... o primeiro acesso pode levar até 1 minuto.
        </p>
      )}
    </div>
  );
}
