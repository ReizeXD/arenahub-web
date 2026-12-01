import { Court, CourtFilterDTO, CreateCourtRecordDTO, UpdateCourtRecordDTO } from './Court';

export interface CourtRepository {
  findAll(filters: CourtFilterDTO): Promise<Court[]>;
  findById(id: string): Promise<Court | null>;
  findByOwnerId(ownerId: string): Promise<Court[]>;
  create(data: CreateCourtRecordDTO): Promise<Court>;
  update(id: string, data: UpdateCourtRecordDTO): Promise<Court>;
  delete(id: string): Promise<void>;
}
