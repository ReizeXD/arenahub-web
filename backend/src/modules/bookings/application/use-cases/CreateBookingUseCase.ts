import {
  DEFAULT_BOOKING_DURATION_MINUTES,
  assertBookingSlotRules,
  parseBookingStart,
  toBookingDTO,
} from '../../domain/Booking';
import { BookingCourtReader } from '../../domain/BookingCourtReader';
import { BookingCourtNotFoundError, SlotUnavailableError } from '../../domain/BookingErrors';
import { BookingRepository } from '../../domain/BookingRepository';
import { CreateBookingInputDTO, CreateBookingOutputDTO } from '../dtos/BookingDTOs';

export interface CreateBookingDeps {
  bookingRepository: BookingRepository;
  courtReader: BookingCourtReader;
  clock?: () => Date;
}

export class CreateBookingUseCase {
  constructor(private readonly deps: CreateBookingDeps) {}

  async execute(input: CreateBookingInputDTO): Promise<CreateBookingOutputDTO> {
    const start = parseBookingStart(input.start);

    const court = await this.deps.courtReader.findById(input.courtId);
    if (!court) {
      throw new BookingCourtNotFoundError();
    }

    const now = (this.deps.clock ?? (() => new Date()))();
    assertBookingSlotRules({
      start,
      now,
      openingHour: court.openingHour,
      closingHour: court.closingHour,
    });

    const existing = await this.deps.bookingRepository.findByCourtAndStart(court.id, start);
    if (existing) {
      throw new SlotUnavailableError();
    }

    const booking = await this.deps.bookingRepository.create({
      courtId: court.id,
      userId: input.userId,
      start,
      durationMinutes: DEFAULT_BOOKING_DURATION_MINUTES,
    });

    return { booking: toBookingDTO(booking) };
  }
}
