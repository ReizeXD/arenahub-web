import { toCourtDTO } from '../../domain/Court';
import { CourtRepository } from '../../domain/CourtRepository';
import { ListCourtsInputDTO, ListCourtsOutputDTO } from '../dtos/CourtDTOs';

export interface ListCourtsDeps {
  courtRepository: CourtRepository;
}

export class ListCourtsUseCase {
  constructor(private readonly deps: ListCourtsDeps) {}

  async execute(input: ListCourtsInputDTO): Promise<ListCourtsOutputDTO> {
    const query = input.query?.trim() || undefined;
    const courts = await this.deps.courtRepository.findAll({
      sport: input.sport,
      query,
    });

    return {
      courts: courts.map(toCourtDTO),
    };
  }
}
