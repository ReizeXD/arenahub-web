import { PrismaClient } from '@prisma/client';
import { CourtBookedSlotReader, FindBookedStartsInputDTO } from '../domain/CourtBookedSlotReader';

export class PrismaCourtBookedSlotReader implements CourtBookedSlotReader {
  constructor(private readonly prisma: PrismaClient) {}

  async findBookedStarts({ courtId, dayStart, dayEnd }: FindBookedStartsInputDTO): Promise<Date[]> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        courtId,
        start: {
          gte: dayStart,
          lt: dayEnd,
        },
      },
      select: {
        start: true,
      },
    });

    return bookings.map((booking) => booking.start);
  }
}
