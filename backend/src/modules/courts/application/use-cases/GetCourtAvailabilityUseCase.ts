import {
  buildArenaDayRange,
  buildAvailabilitySlots,
  parseAvailabilityDate,
} from '../../domain/AvailabilitySlot';
import { CourtBookedSlotReader } from '../../domain/CourtBookedSlotReader';
import { CourtNotFoundError } from '../../domain/CourtErrors';
import { CourtRepository } from '../../domain/CourtRepository';
import { GetCourtAvailabilityInputDTO, GetCourtAvailabilityOutputDTO } from '../dtos/CourtDTOs';

export interface GetCourtAvailabilityDeps {
  courtRepository: CourtRepository;
  bookedSlotReader: CourtBookedSlotReader;
  clock?: () => Date;
}

export class GetCourtAvailabilityUseCase {
  constructor(private readonly deps: GetCourtAvailabilityDeps) {}

  async execute(input: GetCourtAvailabilityInputDTO): Promise<GetCourtAvailabilityOutputDTO> {
    const dateParts = parseAvailabilityDate(input.date);

    const court = await this.deps.courtRepository.findById(input.courtId);
    if (!court) {
      throw new CourtNotFoundError();
    }

    const { dayStart, dayEnd } = buildArenaDayRange(dateParts);
    const bookedStarts = await this.deps.bookedSlotReader.findBookedStarts({
      courtId: court.id,
      dayStart,
      dayEnd,
    });

    const now = (this.deps.clock ?? (() => new Date()))();
    const slots = buildAvailabilitySlots({
      dateParts,
      openingHour: court.openingHour,
      closingHour: court.closingHour,
      bookedStarts,
      now,
    });

    return {
      courtId: court.id,
      date: input.date,
      slots,
    };
  }
}
