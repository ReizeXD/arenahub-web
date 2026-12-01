import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookingCard } from '../components/BookingCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { LoadingState } from '../components/LoadingState';
import { useRouter } from '../context/routerContext';
import * as bookingsService from '../services/bookingsService';
import { UserBookingItemDTO } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';
import { splitAndSortBookings } from '../utils/formatters';

type BookingTab = 'upcoming' | 'past';

function useMyBookings() {
  const [bookings, setBookings] = useState<UserBookingItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    bookingsService
      .listMyBookings()
      .then((list) => {
        if (active) setBookings(list);
      })
      .catch((err: unknown) => {
        if (active) setError(extractErrorMessage(err, 'Não foi possível carregar agendamentos.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((prev) => prev + 1), []);
  return { bookings, loading, error, reload };
}

interface BookingsTabPanelProps {
  activeTab: BookingTab;
  items: UserBookingItemDTO[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onExplore: () => void;
}

function BookingsTabPanel({
  activeTab,
  items,
  loading,
  error,
  onRetry,
  onExplore,
}: BookingsTabPanelProps) {
  if (loading) {
    return <LoadingState message="Carregando seus agendamentos..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (items.length === 0) {
    const isUpcoming = activeTab === 'upcoming';
    return (
      <EmptyState
        title={isUpcoming ? 'Nenhum agendamento futuro' : 'Nenhum jogo no histórico'}
        description={
          isUpcoming
            ? 'Você ainda não tem horários reservados. Explore as quadras disponíveis para agendar seu próximo jogo.'
            : 'Seus agendamentos concluídos aparecerão aqui após o término de cada horário.'
        }
        actionLabel="Explorar quadras"
        onAction={onExplore}
      />
    );
  }

  return (
    <div className="bookings-list">
      {items.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
}

export function MyBookingsPage() {
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState<BookingTab>('upcoming');
  const { bookings, loading, error, reload } = useMyBookings();

  const { upcoming, past } = useMemo(() => splitAndSortBookings(bookings), [bookings]);
  const currentItems = activeTab === 'upcoming' ? upcoming : past;

  return (
    <section aria-labelledby="my-bookings-heading">
      <header className="catalog-header">
        <span className="brand-badge">Agenda do Atleta · ArenaHub</span>
        <h1 id="my-bookings-heading" className="hub-title">
          Meus Agendamentos
        </h1>
        <p className="hub-subtitle">
          Acompanhe seus próximos jogos em ordem cronológica e consulte o histórico de partidas.
        </p>
      </header>

      <div className="tabs-bar" role="tablist" aria-label="Filtrar agendamentos">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          className={activeTab === 'upcoming' ? 'tab-button tab-button--active' : 'tab-button'}
          onClick={() => setActiveTab('upcoming')}
        >
          <span>Próximos</span>
          <span className="tab-count">{upcoming.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'past'}
          className={activeTab === 'past' ? 'tab-button tab-button--active' : 'tab-button'}
          onClick={() => setActiveTab('past')}
        >
          <span>Passados</span>
          <span className="tab-count">{past.length}</span>
        </button>
      </div>

      <div role="tabpanel">
        <BookingsTabPanel
          activeTab={activeTab}
          items={currentItems}
          loading={loading}
          error={error}
          onRetry={reload}
          onExplore={() => navigate('/courts')}
        />
      </div>
    </section>
  );
}
