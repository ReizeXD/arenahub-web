import { Court as PrismaCourt, Prisma, PrismaClient } from '@prisma/client';
import {
  Court,
  CourtFilterDTO,
  CreateCourtRecordDTO,
  Sport,
  UpdateCourtRecordDTO,
} from '../domain/Court';
import { CourtRepository } from '../domain/CourtRepository';

function toDomainCourt(row: PrismaCourt): Court {
  return {
    id: row.id,
    ownerId: row.ownerId,
    name: row.name,
    sport: row.sport as Sport,
    address: row.address,
    pricePerHourInCents: row.pricePerHourInCents,
    imageUrl: row.imageUrl,
    openingHour: row.openingHour,
    closingHour: row.closingHour,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaCourtRepository implements CourtRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: CourtFilterDTO): Promise<Court[]> {
    const where: Prisma.CourtWhereInput = {};

    if (filters.sport) {
      where.sport = filters.sport;
    }

    if (filters.query) {
      where.OR = [
        { name: { contains: filters.query, mode: 'insensitive' } },
        { address: { contains: filters.query, mode: 'insensitive' } },
      ];
    }

    const rows = await this.prisma.court.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return rows.map(toDomainCourt);
  }

  async findById(id: string): Promise<Court | null> {
    const row = await this.prisma.court.findUnique({ where: { id } });
    return row ? toDomainCourt(row) : null;
  }

  async findByOwnerId(ownerId: string): Promise<Court[]> {
    const rows = await this.prisma.court.findMany({
      where: { ownerId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toDomainCourt);
  }

  async create(data: CreateCourtRecordDTO): Promise<Court> {
    const row = await this.prisma.court.create({
      data: {
        ownerId: data.ownerId,
        name: data.name,
        sport: data.sport,
        address: data.address,
        pricePerHourInCents: data.pricePerHourInCents,
        imageUrl: data.imageUrl ?? '',
        openingHour: data.openingHour,
        closingHour: data.closingHour,
      },
    });
    return toDomainCourt(row);
  }

  async update(id: string, data: UpdateCourtRecordDTO): Promise<Court> {
    const row = await this.prisma.court.update({
      where: { id },
      data: {
        name: data.name,
        sport: data.sport,
        address: data.address,
        pricePerHourInCents: data.pricePerHourInCents,
        imageUrl: data.imageUrl,
        openingHour: data.openingHour,
        closingHour: data.closingHour,
      },
    });
    return toDomainCourt(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.court.delete({ where: { id } });
  }
}
