import { useEffect, useMemo, useState } from 'react';
import { CourtCard } from '../components/CourtCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { LoadingState } from '../components/LoadingState';
import * as courtsService from '../services/courtsService';
import { CourtDTO, Sport } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';
import { ALL_SPORTS, SPORT_LABELS } from '../utils/formatters';

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function filterCourts(
  courts: CourtDTO[],
  selectedSport: Sport | undefined,
  searchInput: string,
): CourtDTO[] {
  const normalizedQuery = normalizeText(searchInput);

  return courts.filter((court) => {
    if (selectedSport && court.sport !== selectedSport) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const matchesName = normalizeText(court.name).includes(normalizedQuery);
    const matchesAddress = normalizeText(court.address).includes(normalizedQuery);
    return matchesName || matchesAddress;
  });
}

interface CourtsFiltersPanelProps {
  searchInput: string;
  selectedSport: Sport | undefined;
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onSelectSport: (sport: Sport | undefined) => void;
  onClearFilters: () => void;
}

function CourtsFiltersPanel({
  searchInput,
  selectedSport,
  hasFilters,
  onSearchChange,
  onSelectSport,
  onClearFilters,
}: CourtsFiltersPanelProps) {
  return (
    <div className="filters-panel">
      <div className="search-row">
        <div className="form-group search-input-group">
          <label htmlFor="courts-search" className="form-label">
            Buscar quadra
          </label>
          <input
            id="courts-search"
            type="search"
            className="form-input"
            placeholder="Buscar por nome ou bairro..."
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {hasFilters && (
          <button type="button" className="ghost-button" onClick={onClearFilters}>
            Limpar filtros
          </button>
        )}
      </div>

      <div className="sport-chips" role="group" aria-label="Filtrar por modalidade">
        <button
          type="button"
          className={!selectedSport ? 'sport-chip sport-chip--active' : 'sport-chip'}
          aria-pressed={!selectedSport}
          onClick={() => onSelectSport(undefined)}
        >
          Todas
        </button>
        {ALL_SPORTS.map((sport) => {
          const isSelected = selectedSport === sport;
          return (
            <button
              key={sport}
              type="button"
              className={isSelected ? 'sport-chip sport-chip--active' : 'sport-chip'}
              aria-pressed={isSelected}
              onClick={() => onSelectSport(sport)}
            >
              {SPORT_LABELS[sport]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface CourtsListContentProps {
  loading: boolean;
  error: string | null;
  courts: CourtDTO[];
  hasFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
}

function CourtsListContent({
  loading,
  error,
  courts,
  hasFilters,
  onRetry,
  onClearFilters,
}: CourtsListContentProps) {
  if (loading) {
    return <LoadingState message="Carregando quadras disponíveis..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (courts.length === 0) {
    const emptyDescription = hasFilters
      ? 'Não encontramos quadras para os filtros aplicados. Tente outro termo ou modalidade.'
      : 'Ainda não há quadras cadastradas no sistema.';

    return (
      <EmptyState
        title="Nenhuma quadra encontrada"
        description={emptyDescription}
        actionLabel={hasFilters ? 'Limpar filtros' : undefined}
        onAction={hasFilters ? onClearFilters : undefined}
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

export function CourtsListPage() {
  const [searchInput, setSearchInput] = useState('');
  const [selectedSport, setSelectedSport] = useState<Sport | undefined>(undefined);
  const [courts, setCourts] = useState<CourtDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    courtsService
      .listCourts()
      .then((list) => {
        if (active) setCourts(list);
      })
      .catch((err: unknown) => {
        if (active) setError(extractErrorMessage(err, 'Não foi possível carregar as quadras.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredCourts = useMemo(
    () => filterCourts(courts, selectedSport, searchInput),
    [courts, selectedSport, searchInput],
  );

  const hasFilters = Boolean(selectedSport || searchInput.trim());

  const handleClearFilters = () => {
    setSelectedSport(undefined);
    setSearchInput('');
  };

  return (
    <section aria-labelledby="catalog-heading">
      <header className="catalog-header">
        <span className="brand-badge">Catálogo de Quadras · ArenaHub</span>
        <h1 id="catalog-heading" className="hub-title">
          Explorar quadras
        </h1>
        <p className="hub-subtitle">
          Filtre por modalidade ou busque pelo nome e bairro para conferir os horários disponíveis.
        </p>
      </header>

      <CourtsFiltersPanel
        searchInput={searchInput}
        selectedSport={selectedSport}
        hasFilters={hasFilters}
        onSearchChange={setSearchInput}
        onSelectSport={setSelectedSport}
        onClearFilters={handleClearFilters}
      />

      <CourtsListContent
        loading={loading}
        error={error}
        courts={filteredCourts}
        hasFilters={hasFilters}
        onRetry={() => setReloadKey((prev) => prev + 1)}
        onClearFilters={handleClearFilters}
      />
    </section>
  );
}
