import { Court, CourtFilterDTO } from './Court';

export interface CourtRepository {
  findAll(filters: CourtFilterDTO): Promise<Court[]>;
  findById(id: string): Promise<Court | null>;
}
