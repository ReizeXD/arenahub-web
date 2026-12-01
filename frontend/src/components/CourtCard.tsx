import { CourtDTO } from '../types/api';
import { formatOperatingHours, formatPricePerHour } from '../utils/formatters';
import { CourtMedia } from './CourtMedia';
import { Link } from './Link';

export interface CourtCardProps {
  court: CourtDTO;
}

export function CourtCard({ court }: CourtCardProps) {
  const detailPath = `/courts/${encodeURIComponent(court.id)}`;

  return (
    <article className="court-card">
      <CourtMedia name={court.name} sport={court.sport} imageUrl={court.imageUrl} />

      <div className="court-card-body">
        <h2 className="court-card-title">{court.name}</h2>
        <p className="court-card-address">{court.address}</p>

        <div className="court-meta-list">
          <span className="court-hours">
            {formatOperatingHours(court.openingHour, court.closingHour)}
          </span>
          <span className="court-price">{formatPricePerHour(court.pricePerHourInCents)}</span>
        </div>

        <Link to={detailPath} className="primary-button court-card-cta">
          Ver horários
        </Link>
      </div>
    </article>
  );
}
