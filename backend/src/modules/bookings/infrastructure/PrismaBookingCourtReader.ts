import { PrismaClient } from '@prisma/client';
import { BookingCourtInfo, BookingCourtReader } from '../domain/BookingCourtReader';

export class PrismaBookingCourtReader implements BookingCourtReader {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(courtId: string): Promise<BookingCourtInfo | null> {
    const row = await this.prisma.court.findUnique({ where: { id: courtId } });
    if (!row) {
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      sport: row.sport,
      address: row.address,
      pricePerHourInCents: row.pricePerHourInCents,
      imageUrl: row.imageUrl,
      openingHour: row.openingHour,
      closingHour: row.closingHour,
    };
  }
}
