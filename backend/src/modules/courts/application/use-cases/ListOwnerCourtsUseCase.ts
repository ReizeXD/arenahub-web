import { toCourtDTO } from '../../domain/Court';
import { CourtRepository } from '../../domain/CourtRepository';
import { ListOwnerCourtsOutputDTO } from '../dtos/CourtDTOs';

export interface ListOwnerCourtsDeps {
  courtRepository: CourtRepository;
}

export class ListOwnerCourtsUseCase {
  constructor(private readonly deps: ListOwnerCourtsDeps) {}

  async execute(ownerId: string): Promise<ListOwnerCourtsOutputDTO> {
    const courts = await this.deps.courtRepository.findByOwnerId(ownerId);
    return {
      courts: courts.map(toCourtDTO),
    };
  }
}
