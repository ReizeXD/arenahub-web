import { FormEvent, useState } from 'react';
import { CourtMedia } from '../components/CourtMedia';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { useAppMode } from '../context/appModeContext';
import { useRouter } from '../context/routerContext';
import * as courtsService from '../services/courtsService';
import { Sport } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';
import { CourtFormValues, validateCourtForm } from '../utils/courtValidation';
import { ALL_SPORTS, SPORT_LABELS } from '../utils/formatters';

const OPENING_HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const CLOSING_HOURS = Array.from({ length: 24 }, (_, index) => index + 1);

function formatHourOption(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

interface CourtHoursFieldsProps {
  openingHour: number;
  closingHour: number;
  disabled: boolean;
  onChange: <K extends keyof CourtFormValues>(field: K, value: CourtFormValues[K]) => void;
}

function CourtHoursFields({ openingHour, closingHour, disabled, onChange }: CourtHoursFieldsProps) {
  return (
    <div className="form-row-two">
      <div className="form-group">
        <label htmlFor="court-opening" className="form-label">
          Horário de abertura
        </label>
        <select
          id="court-opening"
          className="form-input"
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
          value={closingHour}
          onChange={(e) => onChange('closingHour', Number(e.target.value))}
          disabled={disabled}
        >
          {CLOSING_HOURS.map((hour) => (
            <option key={hour} value={hour}>
              {formatHourOption(hour)}
            </option>
          ))}
        </select>
      </div>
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

export function CourtFormPage() {
  const { setMode } = useAppMode();
  const { navigate } = useRouter();
  const [values, setValues] = useState<CourtFormValues>(INITIAL_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const updateField = <K extends keyof CourtFormValues>(field: K, value: CourtFormValues[K]) => {
    setValues((previous) => ({ ...previous, [field]: value }));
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
      await courtsService.createCourt(validation.data);
      setMode('owner');
      navigate('/courts/mine', { replace: true });
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'Não foi possível cadastrar a quadra.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="court-form-heading">
      <Link to="/courts/mine" className="back-link">
        ← Voltar para Minhas Quadras
      </Link>

      <header className="catalog-header">
        <span className="brand-badge">Modo Proprietário · Nova Quadra</span>
        <h1 id="court-form-heading" className="hub-title">
          Cadastrar nova quadra
        </h1>
        <p className="hub-subtitle">
          Preencha os dados da arena para publicá-la imediatamente no catálogo.
        </p>
      </header>

      <div className="court-form-layout">
        <div className="court-form-card">
          {errorMessage && <ErrorBanner message={errorMessage} />}
          {submitting && <LoadingState message="Cadastrando quadra..." compact />}

          <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
            <CourtFormFields values={values} disabled={submitting} onChange={updateField} />

            <div className="form-actions">
              <Link to="/courts/mine" className="ghost-button">
                Cancelar
              </Link>
              <button type="submit" className="primary-button" disabled={submitting}>
                {submitting ? 'Publicando...' : 'Cadastrar quadra'}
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
    </section>
  );
}
