import { FormEvent, useCallback, useEffect, useState } from 'react';
import { CourtMedia } from '../components/CourtMedia';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { useAppMode } from '../context/appModeContext';
import { useAuth } from '../context/authContext';
import { useRouter } from '../context/routerContext';
import * as courtsService from '../services/courtsService';
import { CourtDTO, Sport } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';
import {
  CourtFormValues,
  MAX_CLOSING_HOUR,
  MAX_OPENING_HOUR,
  MIN_OPENING_HOUR,
  formatCentsToPriceInput,
  validateCourtForm,
} from '../utils/courtValidation';
import { ALL_SPORTS, SPORT_LABELS } from '../utils/formatters';

const OPENING_HOURS = Array.from(
  { length: MAX_OPENING_HOUR - MIN_OPENING_HOUR + 1 },
  (_, index) => MIN_OPENING_HOUR + index,
);

function getClosingHourOptions(openingHour: number): number[] {
  const firstClosingHour = Math.min(MAX_CLOSING_HOUR, openingHour + 1);
  return Array.from(
    { length: MAX_CLOSING_HOUR - firstClosingHour + 1 },
    (_, index) => firstClosingHour + index,
  );
}

function formatHourOption(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

function formatHoursSummary(openingHour: number, closingHour: number): string {
  const totalSlots = closingHour - openingHour;
  if (totalSlots <= 0) {
    return '';
  }
  const firstSlot = `${formatHourOption(openingHour)} – ${formatHourOption(openingHour + 1)}`;
  const lastSlot = `${formatHourOption(closingHour - 1)} – ${formatHourOption(closingHour)}`;
  if (totalSlots === 1) {
    return `1 horário de 1h por dia: ${firstSlot}.`;
  }
  return `${totalSlots} horários de 1h por dia: de ${firstSlot} até ${lastSlot}.`;
}

interface CourtHoursFieldsProps {
  openingHour: number;
  closingHour: number;
  disabled: boolean;
  onChange: <K extends keyof CourtFormValues>(field: K, value: CourtFormValues[K]) => void;
}

function CourtHoursFields({ openingHour, closingHour, disabled, onChange }: CourtHoursFieldsProps) {
  const closingHours = getClosingHourOptions(openingHour);
  const summary = formatHoursSummary(openingHour, closingHour);

  return (
    <div className="form-group">
      <div className="form-row-two">
        <div className="form-group">
          <label htmlFor="court-opening" className="form-label">
            Horário de abertura
          </label>
          <select
            id="court-opening"
            className="form-input"
            aria-describedby="court-hours-hint"
            value={openingHour}
            onChange={(e) => onChange('openingHour', Number(e.target.value))}
            disabled={disabled}
          >
            {OPENING_HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {formatHourOption(hour)}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="court-closing" className="form-label">
            Horário de fechamento
          </label>
          <select
            id="court-closing"
            className="form-input"
            aria-describedby="court-hours-hint"
            value={closingHour}
            onChange={(e) => onChange('closingHour', Number(e.target.value))}
            disabled={disabled}
          >
            {closingHours.map((hour) => (
              <option key={hour} value={hour}>
                {formatHourOption(hour)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {summary && (
        <p id="court-hours-hint" className="form-hint">
          {summary}
        </p>
      )}
    </div>
  );
}

interface CourtFormFieldsProps {
  values: CourtFormValues;
  disabled: boolean;
  onChange: <K extends keyof CourtFormValues>(field: K, value: CourtFormValues[K]) => void;
}

function CourtFormFields({ values, disabled, onChange }: CourtFormFieldsProps) {
  return (
    <>
      <div className="form-group">
        <label htmlFor="court-name" className="form-label">
          Nome da quadra
        </label>
        <input
          id="court-name"
          type="text"
          className="form-input"
          placeholder="Ex.: Arena Ponta Verde"
          value={values.name}
          onChange={(e) => onChange('name', e.target.value)}
          disabled={disabled}
          required
        />
      </div>

      <div className="form-row-two">
        <div className="form-group">
          <label htmlFor="court-sport" className="form-label">
            Modalidade
          </label>
          <select
            id="court-sport"
            className="form-input"
            value={values.sport}
            onChange={(e) => onChange('sport', e.target.value as Sport)}
            disabled={disabled}
          >
            {ALL_SPORTS.map((sport) => (
              <option key={sport} value={sport}>
                {SPORT_LABELS[sport]}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="court-price" className="form-label">
            Valor por hora (R$)
          </label>
          <input
            id="court-price"
            type="text"
            inputMode="decimal"
            className="form-input"
            placeholder="120,00"
            value={values.priceReais}
            onChange={(e) => onChange('priceReais', e.target.value)}
            disabled={disabled}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="court-address" className="form-label">
          Endereço completo
        </label>
        <input
          id="court-address"
          type="text"
          className="form-input"
          placeholder="Ex.: Av. Álvaro Otacílio, 3000 — Jatiúca"
          value={values.address}
          onChange={(e) => onChange('address', e.target.value)}
          disabled={disabled}
          required
        />
      </div>

      <CourtHoursFields
        openingHour={values.openingHour}
        closingHour={values.closingHour}
        disabled={disabled}
        onChange={onChange}
      />

      <div className="form-group">
        <label htmlFor="court-image-url" className="form-label">
          URL da foto (opcional)
        </label>
        <input
          id="court-image-url"
          type="url"
          className="form-input"
          placeholder="https://exemplo.com/foto-quadra.jpg"
          aria-describedby="court-image-hint"
          value={values.imageUrl}
          onChange={(e) => onChange('imageUrl', e.target.value)}
          disabled={disabled}
        />
        <p id="court-image-hint" className="form-hint">
          Se ficar vazio ou indisponível, exibiremos automaticamente o gradiente da modalidade.
        </p>
      </div>
    </>
  );
}

const INITIAL_VALUES: CourtFormValues = {
  name: '',
  sport: 'SOCIETY',
  address: '',
  priceReais: '',
  imageUrl: '',
  openingHour: 8,
  closingHour: 22,
};

function toFormValues(court: CourtDTO): CourtFormValues {
  const openingHour = Math.min(MAX_OPENING_HOUR, Math.max(MIN_OPENING_HOUR, court.openingHour));
  const closingHour = Math.min(MAX_CLOSING_HOUR, Math.max(openingHour + 1, court.closingHour));

  return {
    name: court.name,
    sport: court.sport,
    address: court.address,
    priceReais: formatCentsToPriceInput(court.pricePerHourInCents),
    imageUrl: court.imageUrl,
    openingHour,
    closingHour,
  };
}

function useCourtForEdit(courtId?: string) {
  const [court, setCourt] = useState<CourtDTO | null>(null);
  const [loading, setLoading] = useState(Boolean(courtId));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!courtId) {
      setCourt(null);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    courtsService
      .getCourtById(courtId)
      .then((loaded) => {
        if (active) setCourt(loaded);
      })
      .catch((err: unknown) => {
        if (active) setError(extractErrorMessage(err, 'Não foi possível carregar a quadra.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courtId, reloadKey]);

  const reload = useCallback(() => setReloadKey((prev) => prev + 1), []);
  return { court, loading, error, reload };
}

interface CourtFormEditorProps {
  courtId?: string;
  initialValues: CourtFormValues;
}

function CourtFormEditor({ courtId, initialValues }: CourtFormEditorProps) {
  const { setMode } = useAppMode();
  const { navigate } = useRouter();
  const [values, setValues] = useState<CourtFormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isEditing = Boolean(courtId);

  const updateField = <K extends keyof CourtFormValues>(field: K, value: CourtFormValues[K]) => {
    setValues((previous) => {
      const next = { ...previous, [field]: value };
      if (field === 'openingHour' && next.openingHour >= next.closingHour) {
        next.closingHour = Math.min(MAX_CLOSING_HOUR, next.openingHour + 1);
      }
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateCourtForm(values);
    if (validation.error || !validation.data) {
      setErrorMessage(validation.error ?? 'Dados da quadra inválidos.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      if (courtId) {
        await courtsService.updateCourt(courtId, validation.data);
      } else {
        await courtsService.createCourt(validation.data);
      }
      setMode('owner');
      navigate('/courts/mine', { replace: true });
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'Não foi possível salvar a quadra.'));
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = isEditing ? 'Salvar alterações' : 'Cadastrar quadra';
  const submittingLabel = isEditing ? 'Salvando...' : 'Publicando...';

  return (
    <div className="court-form-layout">
      <div className="court-form-card">
        {errorMessage && <ErrorBanner message={errorMessage} />}
        {submitting && (
          <LoadingState
            message={isEditing ? 'Salvando alterações...' : 'Cadastrando quadra...'}
            compact
          />
        )}

        <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          <CourtFormFields values={values} disabled={submitting} onChange={updateField} />

          <div className="form-actions">
            <Link to="/courts/mine" className="ghost-button">
              Cancelar
            </Link>
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? submittingLabel : submitLabel}
            </button>
          </div>
        </form>
      </div>

      <aside className="preview-card" aria-label="Pré-visualização do cartão da quadra">
        <h2 className="booking-panel-title">Pré-visualização</h2>
        <CourtMedia
          name={values.name.trim() || 'Nova Quadra'}
          sport={values.sport}
          imageUrl={values.imageUrl}
        />
        <p className="form-hint">
          Assim o destaque visual aparecerá no catálogo de atletas e em Minhas Quadras.
        </p>
      </aside>
    </div>
  );
}

interface CourtFormBodyProps {
  courtId?: string;
  court: CourtDTO | null;
  loading: boolean;
  error: string | null;
  isNotOwner: boolean;
  onRetry: () => void;
}

function CourtFormBody({
  courtId,
  court,
  loading,
  error,
  isNotOwner,
  onRetry,
}: CourtFormBodyProps) {
  if (loading) {
    return <LoadingState message="Carregando dados da quadra..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (isNotOwner) {
    return <ErrorBanner message="Você só pode gerenciar quadras que você mesmo cadastrou." />;
  }

  return (
    <CourtFormEditor
      key={court?.id ?? 'new'}
      courtId={courtId}
      initialValues={court ? toFormValues(court) : INITIAL_VALUES}
    />
  );
}

export function CourtFormPage({ courtId }: { courtId?: string }) {
  const { user } = useAuth();
  const { court, loading, error, reload } = useCourtForEdit(courtId);
  const isEditing = Boolean(courtId);
  const isNotOwner = Boolean(isEditing && court && user && court.ownerId !== user.id);

  const badgeText = isEditing
    ? 'Modo Proprietário · Editar Quadra'
    : 'Modo Proprietário · Nova Quadra';
  const titleText = isEditing ? 'Editar quadra' : 'Cadastrar nova quadra';
  const subtitleText = isEditing
    ? 'Atualize os dados da sua arena. As alterações refletem imediatamente no catálogo.'
    : 'Preencha os dados da arena para publicá-la imediatamente no catálogo.';

  return (
    <section aria-labelledby="court-form-heading">
      <Link to="/courts/mine" className="back-link">
        ← Voltar para Minhas Quadras
      </Link>

      <header className="catalog-header">
        <span className="brand-badge">{badgeText}</span>
        <h1 id="court-form-heading" className="hub-title">
          {titleText}
        </h1>
        <p className="hub-subtitle">{subtitleText}</p>
      </header>

      <CourtFormBody
        courtId={courtId}
        court={court}
        loading={loading}
        error={error}
        isNotOwner={isNotOwner}
        onRetry={reload}
      />
    </section>
  );
}
