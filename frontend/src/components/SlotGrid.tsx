import { AvailabilitySlotDTO } from '../types/api';
import { formatSlotInterval } from '../utils/formatters';

export interface SlotGridProps {
  slots: AvailabilitySlotDTO[];
  selectedStart: string | null;
  onSelect: (slot: AvailabilitySlotDTO) => void;
}

function resolveSlotState(slot: AvailabilitySlotDTO, selectedStart: string | null) {
  if (!slot.isAvailable) {
    return { className: 'slot-button slot-button--unavailable', statusLabel: 'Indisponível' };
  }
  if (slot.start === selectedStart) {
    return { className: 'slot-button slot-button--selected', statusLabel: 'Selecionado' };
  }
  return { className: 'slot-button', statusLabel: 'Disponível' };
}

export function SlotGrid({ slots, selectedStart, onSelect }: SlotGridProps) {
  return (
    <div className="slots-grid" role="group" aria-label="Horários disponíveis">
      {slots.map((slot) => {
        const isSelected = slot.start === selectedStart;
        const { className, statusLabel } = resolveSlotState(slot, selectedStart);

        return (
          <button
            key={slot.start}
            type="button"
            className={className}
            disabled={!slot.isAvailable}
            aria-pressed={slot.isAvailable ? isSelected : undefined}
            onClick={() => onSelect(slot)}
          >
            <span className="slot-time">{formatSlotInterval(slot)}</span>
            <span className="slot-status">{statusLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
