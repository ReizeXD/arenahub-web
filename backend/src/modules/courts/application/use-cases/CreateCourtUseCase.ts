import { assertCourtInvariants, toCourtDTO } from '../../domain/Court';
import { CourtRepository } from '../../domain/CourtRepository';
import { CreateCourtInputDTO, CreateCourtOutputDTO } from '../dtos/CourtDTOs';

export interface CreateCourtDeps {
  courtRepository: CourtRepository;
}

export class CreateCourtUseCase {
  constructor(private readonly deps: CreateCourtDeps) {}

  async execute(input: CreateCourtInputDTO): Promise<CreateCourtOutputDTO> {
    assertCourtInvariants({
      name: input.name,
      sport: input.sport,
      address: input.address,
      pricePerHourInCents: input.pricePerHourInCents,
      openingHour: input.openingHour,
      closingHour: input.closingHour,
    });

    const court = await this.deps.courtRepository.create({
      ownerId: input.ownerId,
      name: input.name.trim(),
      sport: input.sport,
      address: input.address.trim(),
      pricePerHourInCents: input.pricePerHourInCents,
      imageUrl: input.imageUrl?.trim() ?? '',
      openingHour: input.openingHour,
      closingHour: input.closingHour,
    });

    return {
      court: toCourtDTO(court),
    };
  }
}
