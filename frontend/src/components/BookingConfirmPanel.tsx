import { AvailabilitySlotDTO, CourtDTO } from '../types/api';
import { formatCurrency, formatDatePtBr, formatSlotInterval } from '../utils/formatters';
import { Link } from './Link';

export interface BookingConfirmPanelProps {
  court: CourtDTO;
  date: string;
  selectedSlot: AvailabilitySlotDTO | null;
  isAuthenticated: boolean;
  submitting: boolean;
  onConfirm: () => void;
}

export function BookingConfirmPanel({
  court,
  date,
  selectedSlot,
  isAuthenticated,
  submitting,
  onConfirm,
}: BookingConfirmPanelProps) {
  if (!selectedSlot) {
    return (
      <aside className="booking-panel" aria-live="polite">
        <h2 className="booking-panel-title">Confirmar reserva</h2>
        <p className="booking-panel-hint">
          Selecione um horário disponível na grade acima para visualizar o resumo e reservar.
        </p>
      </aside>
    );
  }

  const interval = formatSlotInterval(selectedSlot);

  return (
    <aside className="booking-panel" aria-live="polite">
      <h2 className="booking-panel-title">Resumo do agendamento</h2>
      <dl className="booking-summary">
        <div>
          <dt>Quadra</dt>
          <dd>{court.name}</dd>
        </div>
        <div>
          <dt>Data</dt>
          <dd>{formatDatePtBr(date)}</dd>
        </div>
        <div>
          <dt>Horário (1h)</dt>
          <dd>{interval}</dd>
        </div>
        <div>
          <dt>Valor</dt>
          <dd>{formatCurrency(court.pricePerHourInCents)}</dd>
        </div>
      </dl>

      {isAuthenticated ? (
        <button
          type="button"
          className="primary-button booking-confirm-btn"
          disabled={submitting}
          onClick={onConfirm}
        >
          {submitting ? 'Confirmando...' : 'Confirmar agendamento'}
        </button>
      ) : (
        <div className="booking-auth-prompt">
          <p className="booking-panel-hint">
            Entre na sua conta ou cadastre-se gratuitamente para confirmar este horário.
          </p>
          <div className="hub-actions">
            <Link to="/login" className="primary-button">
              Entrar
            </Link>
            <Link to="/register" className="secondary-button">
              Criar conta
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
