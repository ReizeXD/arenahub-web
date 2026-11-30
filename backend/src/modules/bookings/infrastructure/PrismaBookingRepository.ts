import { Booking as PrismaBooking, Prisma, PrismaClient } from '@prisma/client';
import { Booking, BookingWithCourt, CreateBookingRecordDTO } from '../domain/Booking';
import { SlotUnavailableError } from '../domain/BookingErrors';
import { BookingRepository } from '../domain/BookingRepository';

function toDomainBooking(row: PrismaBooking): Booking {
  return {
    id: row.id,
    courtId: row.courtId,
    userId: row.userId,
    start: row.start,
    durationMinutes: row.durationMinutes,
    createdAt: row.createdAt,
  };
}

export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByCourtAndStart(courtId: string, start: Date): Promise<Booking | null> {
    const row = await this.prisma.booking.findUnique({
      where: {
        courtId_start: {
          courtId,
          start,
        },
      },
    });
    return row ? toDomainBooking(row) : null;
  }

  async create(data: CreateBookingRecordDTO): Promise<Booking> {
    try {
      const row = await this.prisma.booking.create({ data });
      return toDomainBooking(row);
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new SlotUnavailableError();
      }
      throw error;
    }
  }

  async findByUserIdWithCourt(userId: string): Promise<BookingWithCourt[]> {
    const rows = await this.prisma.booking.findMany({
      where: { userId },
      include: { court: true },
      orderBy: { start: 'asc' },
    });

    return rows.map((row) => ({
      booking: toDomainBooking(row),
      court: {
        id: row.court.id,
        name: row.court.name,
        sport: row.court.sport,
        address: row.court.address,
        pricePerHourInCents: row.court.pricePerHourInCents,
        imageUrl: row.court.imageUrl,
      },
    }));
  }
}
