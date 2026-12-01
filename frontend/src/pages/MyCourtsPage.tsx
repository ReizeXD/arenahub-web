import { useCallback, useEffect, useState } from 'react';
import { CourtCard } from '../components/CourtCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { useRouter } from '../context/routerContext';
import * as courtsService from '../services/courtsService';
import { CourtDTO } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';

function useMyCourts() {
  const [courts, setCourts] = useState<CourtDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    courtsService
      .listMyCourts()
      .then((list) => {
        if (active) setCourts(list);
      })
      .catch((err: unknown) => {
        if (active) setError(extractErrorMessage(err, 'Não foi possível carregar suas quadras.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((prev) => prev + 1), []);
  return { courts, loading, error, reload };
}

interface MyCourtsContentProps {
  courts: CourtDTO[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onCreate: () => void;
}

function MyCourtsContent({ courts, loading, error, onRetry, onCreate }: MyCourtsContentProps) {
  if (loading) {
    return <LoadingState message="Carregando suas quadras..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (courts.length === 0) {
    return (
      <EmptyState
        title="Você ainda não cadastrou nenhuma quadra"
        description="Cadastre sua primeira quadra para que atletas possam consultar horários e agendar."
        actionLabel="Cadastrar primeira quadra"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="courts-grid">
      {courts.map((court) => (
        <CourtCard key={court.id} court={court} />
      ))}
    </div>
  );
}

export function MyCourtsPage() {
  const { navigate } = useRouter();
  const { courts, loading, error, reload } = useMyCourts();

  return (
    <section aria-labelledby="my-courts-heading">
      <header className="page-header-row">
        <div>
          <span className="brand-badge">Modo Proprietário · ArenaHub</span>
          <h1 id="my-courts-heading" className="hub-title">
            Minhas Quadras
          </h1>
          <p className="hub-subtitle">
            Gerencie as quadras vinculadas à sua conta. Novas quadras ficam disponíveis
            imediatamente no catálogo público.
          </p>
        </div>

        <Link to="/courts/new" className="primary-button">
          + Nova quadra
        </Link>
      </header>

      <MyCourtsContent
        courts={courts}
        loading={loading}
        error={error}
        onRetry={reload}
        onCreate={() => navigate('/courts/new')}
      />
    </section>
  );
}
