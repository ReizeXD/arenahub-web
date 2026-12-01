import { toCourtDTO } from '../../domain/Court';
import { CourtNotFoundError } from '../../domain/CourtErrors';
import { CourtRepository } from '../../domain/CourtRepository';
import { GetCourtByIdOutputDTO } from '../dtos/CourtDTOs';

export interface GetCourtByIdDeps {
  courtRepository: CourtRepository;
}

export class GetCourtByIdUseCase {
  constructor(private readonly deps: GetCourtByIdDeps) {}

  async execute(courtId: string): Promise<GetCourtByIdOutputDTO> {
    const court = await this.deps.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError();
    }

    return {
      court: toCourtDTO(court),
    };
  }
}
