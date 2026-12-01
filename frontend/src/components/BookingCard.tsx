import { UserBookingItemDTO } from '../types/api';
import { formatBookingInterval, formatCurrency, formatIsoDatePtBr } from '../utils/formatters';
import { CourtMedia } from './CourtMedia';
import { Link } from './Link';

export interface BookingCardProps {
  booking: UserBookingItemDTO;
}

export function BookingCard({ booking }: BookingCardProps) {
  const statusClass = booking.isPast
    ? 'booking-status-badge booking-status-badge--past'
    : 'booking-status-badge booking-status-badge--upcoming';
  const statusLabel = booking.isPast ? 'Passado' : 'Próximo';
  const courtPath = `/courts/${encodeURIComponent(booking.courtId)}`;

  return (
    <article className="booking-card">
      <CourtMedia
        name={booking.court.name}
        sport={booking.court.sport}
        imageUrl={booking.court.imageUrl}
        variant="compact"
      />

      <div className="booking-card-body">
        <div className="booking-card-top">
          <div>
            <h2 className="booking-card-title">{booking.court.name}</h2>
            <p className="court-card-address">{booking.court.address}</p>
          </div>
          <span className={statusClass}>{statusLabel}</span>
        </div>

        <dl className="booking-card-meta">
          <div className="booking-meta-item">
            <dt>Data</dt>
            <dd>{formatIsoDatePtBr(booking.start)}</dd>
          </div>
          <div className="booking-meta-item">
            <dt>Horário</dt>
            <dd>{formatBookingInterval(booking.start, booking.end)}</dd>
          </div>
          <div className="booking-meta-item">
            <dt>Valor</dt>
            <dd className="court-price">{formatCurrency(booking.court.pricePerHourInCents)}</dd>
          </div>
        </dl>

        <div className="booking-card-footer">
          <Link to={courtPath} className="ghost-button">
            Ver quadra
          </Link>
        </div>
      </div>
    </article>
  );
}
