import { useCallback, useEffect, useState } from 'react';
import { BookingConfirmPanel } from '../components/BookingConfirmPanel';
import { CourtMedia } from '../components/CourtMedia';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { SlotGrid } from '../components/SlotGrid';
import { useAuth } from '../context/authContext';
import { ApiClientError } from '../services/apiClient';
import * as bookingsService from '../services/bookingsService';
import * as courtsService from '../services/courtsService';
import { AvailabilitySlotDTO, CourtDTO } from '../types/api';
import { extractErrorMessage } from '../utils/authValidation';
import {
  formatDatePtBr,
  formatOperatingHours,
  formatPricePerHour,
  formatSlotInterval,
  getTodayArenaDateString,
} from '../utils/formatters';

function CourtDetailHeader({ court }: { court: CourtDTO }) {
  return (
    <div className="court-detail-header">
      <CourtMedia
        name={court.name}
        sport={court.sport}
        imageUrl={court.imageUrl}
        variant="detail"
      />

      <div className="court-detail-info">
        <h1 className="hub-title">{court.name}</h1>
        <p className="court-detail-address">{court.address}</p>

        <div className="court-detail-meta">
          <span className="court-hours">
            Funcionamento: {formatOperatingHours(court.openingHour, court.closingHour)}
          </span>
          <span className="court-price">{formatPricePerHour(court.pricePerHourInCents)}</span>
        </div>
      </div>
    </div>
  );
}

interface SlotsContentProps {
  loading: boolean;
  error: string | null;
  slots: AvailabilitySlotDTO[];
  selectedStart: string | null;
  onRetry: () => void;
  onSelect: (slot: AvailabilitySlotDTO) => void;
}

function SlotsContent({
  loading,
  error,
  slots,
  selectedStart,
  onRetry,
  onSelect,
}: SlotsContentProps) {
  if (loading) {
    return <LoadingState message="Consultando grade de horários..." compact />;
  }
  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }
  if (slots.length === 0) {
    return (
      <EmptyState
        title="Sem horários configurados"
        description="Esta quadra não possui horários disponíveis para a data selecionada."
      />
    );
  }
  return <SlotGrid slots={slots} selectedStart={selectedStart} onSelect={onSelect} />;
}

interface AvailabilitySectionProps {
  today: string;
  selectedDate: string;
  slots: AvailabilitySlotDTO[];
  slotsLoading: boolean;
  slotsError: string | null;
  selectedSlot: AvailabilitySlotDTO | null;
  submitting: boolean;
  bookingError: string | null;
  bookingSuccess: string | null;
  onDateChange: (date: string) => void;
  onRetrySlots: () => void;
  onSelectSlot: (slot: AvailabilitySlotDTO) => void;
}

function AvailabilitySection(props: AvailabilitySectionProps) {
  return (
    <section className="availability-section" aria-labelledby="availability-heading">
      <div className="availability-header">
        <div>
          <h2 id="availability-heading" className="availability-title">
            Horários disponíveis
          </h2>
          <p className="availability-subtitle">
            Cada reserva tem duração fixa de 1 hora (horário de Maceió, GMT-3).
          </p>
        </div>

        <div className="date-picker-row">
          <label htmlFor="availability-date" className="form-label">
            Escolha a data
          </label>
          <input
            id="availability-date"
            type="date"
            className="form-input"
            min={props.today}
            value={props.selectedDate}
            onChange={(e) => props.onDateChange(e.target.value)}
          />
        </div>
      </div>

      {props.bookingSuccess && (
        <div className="success-banner" role="status" aria-live="polite">
          <p className="success-banner-text">{props.bookingSuccess}</p>
          <Link to="/bookings" className="text-link">
            Ver em Meus Agendamentos
          </Link>
        </div>
      )}

      {props.bookingError && <ErrorBanner message={props.bookingError} />}
      {props.submitting && <LoadingState message="Confirmando agendamento..." compact />}

      <SlotsContent
        loading={props.slotsLoading}
        error={props.slotsError}
        slots={props.slots}
        selectedStart={props.selectedSlot?.start ?? null}
        onRetry={props.onRetrySlots}
        onSelect={props.onSelectSlot}
      />
    </section>
  );
}

function useCourtData(courtId: string) {
  const [court, setCourt] = useState<CourtDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    courtsService
      .getCourtById(courtId)
      .then((loaded) => {
        if (active) setCourt(loaded);
      })
      .catch((err: unknown) => {
        if (active)
          setError(extractErrorMessage(err, 'Não foi possível carregar os dados da quadra.'));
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

function useAvailabilityData(courtId: string, selectedDate: string) {
  const [slots, setSlots] = useState<AvailabilitySlotDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    courtsService
      .getCourtAvailability(courtId, selectedDate)
      .then((data) => {
        if (active) setSlots(data.slots);
      })
      .catch((err: unknown) => {
        if (active) setError(extractErrorMessage(err, 'Não foi possível consultar os horários.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courtId, selectedDate, reloadKey]);

  const reload = useCallback(() => setReloadKey((prev) => prev + 1), []);
  return { slots, loading, error, reload };
}

export function CourtDetailPage({ courtId }: { courtId: string }) {
  const { isAuthenticated } = useAuth();
  const today = getTodayArenaDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlotDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const courtState = useCourtData(courtId);
  const slotsState = useAvailabilityData(courtId, selectedDate);
  const { reload: reloadSlots } = slotsState;

  const handleDateChange = (nextDate: string) => {
    setSelectedDate(nextDate);
    setSelectedSlot(null);
    setBookingError(null);
    setBookingSuccess(null);
  };

  const handleConfirmBooking = useCallback(async () => {
    if (!courtState.court || !selectedSlot) return;

    setSubmitting(true);
    setBookingError(null);
    setBookingSuccess(null);

    try {
      await bookingsService.createBooking({
        courtId: courtState.court.id,
        start: selectedSlot.start,
      });
      const interval = formatSlotInterval(selectedSlot);
      setBookingSuccess(
        `Reserva confirmada para ${formatDatePtBr(selectedDate)} (${interval}) na ${courtState.court.name}.`,
      );
      setSelectedSlot(null);
      reloadSlots();
    } catch (err: unknown) {
      setBookingError(extractErrorMessage(err, 'Não foi possível concluir seu agendamento.'));
      if (err instanceof ApiClientError && err.status === 409) {
        setSelectedSlot(null);
        reloadSlots();
      }
    } finally {
      setSubmitting(false);
    }
  }, [courtState.court, selectedDate, selectedSlot, reloadSlots]);

  return (
    <section aria-label="Detalhes da quadra e reserva">
      <Link to="/courts" className="back-link">
        ← Voltar para o catálogo
      </Link>

      {courtState.loading && <LoadingState message="Carregando detalhes da quadra..." />}

      {!courtState.loading && courtState.error && (
        <ErrorBanner message={courtState.error} onRetry={courtState.reload} />
      )}

      {!courtState.loading && !courtState.error && courtState.court && (
        <div className="court-detail-layout">
          <CourtDetailHeader court={courtState.court} />

          <AvailabilitySection
            today={today}
            selectedDate={selectedDate}
            slots={slotsState.slots}
            slotsLoading={slotsState.loading}
            slotsError={slotsState.error}
            selectedSlot={selectedSlot}
            submitting={submitting}
            bookingError={bookingError}
            bookingSuccess={bookingSuccess}
            onDateChange={handleDateChange}
            onRetrySlots={slotsState.reload}
            onSelectSlot={(slot) => {
              setSelectedSlot(slot);
              setBookingError(null);
              setBookingSuccess(null);
            }}
          />

          <BookingConfirmPanel
            court={courtState.court}
            date={selectedDate}
            selectedSlot={selectedSlot}
            isAuthenticated={isAuthenticated}
            submitting={submitting}
            onConfirm={() => void handleConfirmBooking()}
          />
        </div>
      )}
    </section>
  );
}
