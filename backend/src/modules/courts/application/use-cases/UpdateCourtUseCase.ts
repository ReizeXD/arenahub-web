import { assertCourtInvariants, toCourtDTO } from '../../domain/Court';
import { CourtNotFoundError, ForbiddenCourtActionError } from '../../domain/CourtErrors';
import { CourtRepository } from '../../domain/CourtRepository';
import { UpdateCourtInputDTO, UpdateCourtOutputDTO } from '../dtos/CourtDTOs';

export interface UpdateCourtDeps {
  courtRepository: CourtRepository;
}

export class UpdateCourtUseCase {
  constructor(private readonly deps: UpdateCourtDeps) {}

  async execute(input: UpdateCourtInputDTO): Promise<UpdateCourtOutputDTO> {
    const existing = await this.deps.courtRepository.findById(input.courtId);
    if (!existing) {
      throw new CourtNotFoundError();
    }

    if (existing.ownerId !== input.ownerId) {
      throw new ForbiddenCourtActionError();
    }

    assertCourtInvariants({
      name: input.name,
      sport: input.sport,
      address: input.address,
      pricePerHourInCents: input.pricePerHourInCents,
      openingHour: input.openingHour,
      closingHour: input.closingHour,
    });

    const updated = await this.deps.courtRepository.update(existing.id, {
      name: input.name.trim(),
      sport: input.sport,
      address: input.address.trim(),
      pricePerHourInCents: input.pricePerHourInCents,
      imageUrl: input.imageUrl?.trim() ?? '',
      openingHour: input.openingHour,
      closingHour: input.closingHour,
    });

    return { court: toCourtDTO(updated) };
  }
}
