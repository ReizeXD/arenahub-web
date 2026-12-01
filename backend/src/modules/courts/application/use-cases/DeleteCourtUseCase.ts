import { CourtNotFoundError, ForbiddenCourtActionError } from '../../domain/CourtErrors';
import { CourtRepository } from '../../domain/CourtRepository';
import { DeleteCourtInputDTO } from '../dtos/CourtDTOs';

export interface DeleteCourtDeps {
  courtRepository: CourtRepository;
}

export class DeleteCourtUseCase {
  constructor(private readonly deps: DeleteCourtDeps) {}

  async execute(input: DeleteCourtInputDTO): Promise<void> {
    const existing = await this.deps.courtRepository.findById(input.courtId);
    if (!existing) {
      throw new CourtNotFoundError();
    }

    if (existing.ownerId !== input.ownerId) {
      throw new ForbiddenCourtActionError();
    }

    await this.deps.courtRepository.delete(existing.id);
  }
}
