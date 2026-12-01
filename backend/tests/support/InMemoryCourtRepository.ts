import { randomUUID } from 'node:crypto';
import {
  Court,
  CourtFilterDTO,
  CreateCourtRecordDTO,
  UpdateCourtRecordDTO,
} from '../../src/modules/courts/domain/Court';
import { CourtNotFoundError } from '../../src/modules/courts/domain/CourtErrors';
import { CourtRepository } from '../../src/modules/courts/domain/CourtRepository';

function matchesQuery(court: Court, normalizedQuery: string): boolean {
  const nameMatches = court.name.toLowerCase().includes(normalizedQuery);
  const addressMatches = court.address.toLowerCase().includes(normalizedQuery);
  return nameMatches || addressMatches;
}

export class InMemoryCourtRepository implements CourtRepository {
  private readonly courts: Court[];

  constructor(initialCourts: Court[] = []) {
    this.courts = [...initialCourts];
  }

  async findAll(filters: CourtFilterDTO): Promise<Court[]> {
    const normalizedQuery = filters.query?.toLowerCase();

    return this.courts
      .filter((court) => {
        if (filters.sport && court.sport !== filters.sport) {
          return false;
        }
        if (normalizedQuery && !matchesQuery(court, normalizedQuery)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async findById(id: string): Promise<Court | null> {
    return this.courts.find((court) => court.id === id) ?? null;
  }

  async findByOwnerId(ownerId: string): Promise<Court[]> {
    return this.courts
      .filter((court) => court.ownerId === ownerId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async create(data: CreateCourtRecordDTO): Promise<Court> {
    const now = new Date();
    const court: Court = {
      id: randomUUID(),
      ownerId: data.ownerId,
      name: data.name,
      sport: data.sport,
      address: data.address,
      pricePerHourInCents: data.pricePerHourInCents,
      imageUrl: data.imageUrl ?? '',
      openingHour: data.openingHour,
      closingHour: data.closingHour,
      createdAt: now,
      updatedAt: now,
    };

    this.courts.push(court);
    return court;
  }

  async update(id: string, data: UpdateCourtRecordDTO): Promise<Court> {
    const index = this.courts.findIndex((court) => court.id === id);
    if (index === -1) {
      throw new CourtNotFoundError();
    }

    const updated: Court = {
      ...this.courts[index],
      ...data,
      updatedAt: new Date(),
    };
    this.courts[index] = updated;
    return updated;
  }

  async delete(id: string): Promise<void> {
    const index = this.courts.findIndex((court) => court.id === id);
    if (index === -1) {
      throw new CourtNotFoundError();
    }
    this.courts.splice(index, 1);
  }
}
