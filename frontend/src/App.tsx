import { useCallback, useEffect, useState } from 'react';
import { checkHealth, HealthResult } from './services/healthService';

function formatDuration(elapsedMs: number): string {
  if (elapsedMs >= 1000) {
    return `${(elapsedMs / 1000).toFixed(2)} s`;
  }
  return `${elapsedMs} ms`;
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [slowColdStart, setSlowColdStart] = useState(false);
  const [result, setResult] = useState<HealthResult | null>(null);

  const runHealthCheck = useCallback(async () => {
    setLoading(true);
    setSlowColdStart(false);

    const coldStartTimer = window.setTimeout(() => {
      setSlowColdStart(true);
    }, 3000);

    try {
      const health = await checkHealth();
      setResult(health);
    } finally {
      window.clearTimeout(coldStartTimer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  return (
    <main className="status-page">
      <section className="status-card" aria-labelledby="status-heading">
        <span className="brand-badge">ArenaHub Web · Etapa 2</span>
        <h1 id="status-heading" className="status-title">
          Status do Sistema
        </h1>
        <p className="status-subtitle">
          Verificação ponta a ponta entre Vercel (Frontend), Render (API) e Neon (PostgreSQL).
        </p>

        {loading && (
          <div className="status-box status-box--loading" role="status" aria-live="polite">
            <p className="status-headline">Consultando API e banco de dados...</p>
            {slowColdStart && (
              <p className="status-meta">
                Acordando o servidor gratuito no Render após hibernação. O primeiro acesso pode
                levar cerca de 1 minuto.
              </p>
            )}
          </div>
        )}

        {!loading && result?.ok && (
          <div className="status-box status-box--ok" role="status" aria-live="polite">
            <p className="status-headline">{result.message}</p>
            <p className="status-meta">
              Tempo de resposta: {formatDuration(result.elapsedMs)}
            </p>
          </div>
        )}

        {!loading && result && !result.ok && (
          <div className="status-box status-box--error" role="alert">
            <p className="status-headline">Falha na verificação</p>
            <p className="status-meta">{result.message}</p>
          </div>
        )}

        <button
          type="button"
          className="primary-button"
          onClick={() => void runHealthCheck()}
          disabled={loading}
        >
          {loading ? 'Verificando...' : 'Verificar novamente'}
        </button>
      </section>
    </main>
  );
}

export default App;
