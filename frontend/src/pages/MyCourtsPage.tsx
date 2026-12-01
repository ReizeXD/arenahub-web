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

interface OwnerCardActionsProps {
  courtId: string;
  isConfirming: boolean;
  isDeleting: boolean;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

function OwnerCardActions({
  courtId,
  isConfirming,
  isDeleting,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: OwnerCardActionsProps) {
  const encodedId = encodeURIComponent(courtId);

  if (isConfirming) {
    return (
      <div className="delete-confirm-box" role="region" aria-label="Confirmar exclusão">
        <p className="delete-confirm-text">Confirmar exclusão desta quadra?</p>
        <div className="owner-card-actions">
          <button
            type="button"
            className="danger-button danger-button--solid"
            disabled={isDeleting}
            onClick={onConfirmDelete}
          >
            {isDeleting ? 'Excluindo...' : 'Sim, excluir'}
          </button>
          <button
            type="button"
            className="ghost-button"
            disabled={isDeleting}
            onClick={onCancelDelete}
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="owner-card-actions">
      <Link to={`/courts/${encodedId}/edit`} className="secondary-button">
        Editar
      </Link>
      <Link to={`/courts/${encodedId}`} className="ghost-button">
        Horários
      </Link>
      <button type="button" className="danger-button" onClick={onRequestDelete}>
        Excluir
      </button>
    </div>
  );
}

interface MyCourtsContentProps {
  courts: CourtDTO[];
  loading: boolean;
  error: string | null;
  confirmingId: string | null;
  deletingId: string | null;
  onRetry: () => void;
  onCreate: () => void;
  onRequestDelete: (id: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (court: CourtDTO) => void;
}

function MyCourtsContent(props: MyCourtsContentProps) {
  if (props.loading) {
    return <LoadingState message="Carregando suas quadras..." />;
  }

  if (props.error) {
    return <ErrorBanner message={props.error} onRetry={props.onRetry} />;
  }

  if (props.courts.length === 0) {
    return (
      <EmptyState
        title="Você ainda não cadastrou nenhuma quadra"
        description="Cadastre sua primeira quadra para que atletas possam consultar horários e agendar."
        actionLabel="Cadastrar primeira quadra"
        onAction={props.onCreate}
      />
    );
  }

  return (
    <div className="courts-grid">
      {props.courts.map((court) => (
        <CourtCard
          key={court.id}
          court={court}
          footer={
            <OwnerCardActions
              courtId={court.id}
              isConfirming={props.confirmingId === court.id}
              isDeleting={props.deletingId === court.id}
              onRequestDelete={() => props.onRequestDelete(court.id)}
              onCancelDelete={props.onCancelDelete}
              onConfirmDelete={() => props.onConfirmDelete(court)}
            />
          }
        />
      ))}
    </div>
  );
}

export function MyCourtsPage() {
  const { navigate } = useRouter();
  const { courts, loading, error, reload } = useMyCourts();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  const handleConfirmDelete = async (court: CourtDTO) => {
    setDeletingId(court.id);
    setDeleteError(null);
    setDeleteSuccess(null);

    try {
      await courtsService.deleteCourt(court.id);
      setConfirmingId(null);
      setDeleteSuccess('Quadra excluída com sucesso.');
      reload();
    } catch (err: unknown) {
      setDeleteError(extractErrorMessage(err, 'Não foi possível excluir a quadra.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="my-courts-heading">
      <header className="page-header-row">
        <div>
          <span className="brand-badge">Modo Proprietário · ArenaHub</span>
          <h1 id="my-courts-heading" className="hub-title">
            Minhas Quadras
          </h1>
          <p className="hub-subtitle">
            Gerencie as quadras vinculadas à sua conta. Edite informações ou cadastre novas quadras
            a qualquer momento.
          </p>
        </div>

        <Link to="/courts/new" className="primary-button">
          + Nova quadra
        </Link>
      </header>

      {deleteSuccess && (
        <div className="success-banner" role="status" aria-live="polite">
          <p className="success-banner-text">{deleteSuccess}</p>
        </div>
      )}

      {deleteError && <ErrorBanner message={deleteError} />}
      {deletingId && <LoadingState message="Excluindo quadra..." compact />}

      <MyCourtsContent
        courts={courts}
        loading={loading}
        error={error}
        confirmingId={confirmingId}
        deletingId={deletingId}
        onRetry={reload}
        onCreate={() => navigate('/courts/new')}
        onRequestDelete={(id) => {
          setConfirmingId(id);
          setDeleteError(null);
          setDeleteSuccess(null);
        }}
        onCancelDelete={() => setConfirmingId(null)}
        onConfirmDelete={(court) => void handleConfirmDelete(court)}
      />
    </section>
  );
}
