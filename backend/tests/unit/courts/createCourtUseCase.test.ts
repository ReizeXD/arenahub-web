import { describe, expect, it } from 'vitest';
import { CreateCourtUseCase } from '../../../src/modules/courts/application/use-cases/CreateCourtUseCase';
import { Sport } from '../../../src/modules/courts/domain/Court';
import { InvalidCourtDataError } from '../../../src/modules/courts/domain/CourtErrors';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

describe('CreateCourtUseCase', () => {
  it('creates a court with valid data and trims strings', async () => {
    const courtRepository = new InMemoryCourtRepository();
    const useCase = new CreateCourtUseCase({ courtRepository });

    const result = await useCase.execute({
      ownerId: 'owner-1',
      name: '  Arena Ponta Verde  ',
      sport: 'BEACH_TENNIS',
      address: '  Av. Dr. Antonio Gouveia, 145  ',
      pricePerHourInCents: 12000,
      imageUrl: '  https://example.com/court.jpg  ',
      openingHour: 8,
      closingHour: 22,
    });

    expect(result.court).toEqual({
      id: expect.any(String),
      ownerId: 'owner-1',
      name: 'Arena Ponta Verde',
      sport: 'BEACH_TENNIS',
      address: 'Av. Dr. Antonio Gouveia, 145',
      pricePerHourInCents: 12000,
      imageUrl: 'https://example.com/court.jpg',
      openingHour: 8,
      closingHour: 22,
    });

    const stored = await courtRepository.findById(result.court.id);
    expect(stored?.name).toBe('Arena Ponta Verde');
  });

  interface InvalidCourtTestCase {
    name: string;
    sport: Sport;
    address: string;
    price: number;
    open: number;
    close: number;
    expectedMessage: string;
  }

  it.each<InvalidCourtTestCase>([
    {
      name: '',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 10000,
      open: 8,
      close: 22,
      expectedMessage: 'Informe um nome válido para a quadra.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: '   ',
      price: 10000,
      open: 8,
      close: 22,
      expectedMessage: 'Informe o endereço da quadra.',
    },
    {
      name: 'Quadra',
      sport: 'INVALID_SPORT' as Sport,
      address: 'Endereco',
      price: 10000,
      open: 8,
      close: 22,
      expectedMessage: 'Modalidade esportiva inválida.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 0,
      open: 8,
      close: 22,
      expectedMessage: 'O valor por hora deve ser maior que zero.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: -50,
      open: 8,
      close: 22,
      expectedMessage: 'O valor por hora deve ser maior que zero.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 100.5,
      open: 8,
      close: 22,
      expectedMessage: 'O valor por hora deve ser maior que zero.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 10000,
      open: 22,
      close: 8,
      expectedMessage: 'O horário de fechamento deve ser posterior ao de abertura.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 10000,
      open: 8,
      close: 8,
      expectedMessage: 'O horário de fechamento deve ser posterior ao de abertura.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 10000,
      open: -1,
      close: 22,
      expectedMessage: 'O horário de fechamento deve ser posterior ao de abertura.',
    },
    {
      name: 'Quadra',
      sport: 'SOCIETY',
      address: 'Endereco',
      price: 10000,
      open: 8,
      close: 25,
      expectedMessage: 'O horário de fechamento deve ser posterior ao de abertura.',
    },
  ])('throws InvalidCourtDataError when data is invalid ($expectedMessage)', async (testCase) => {
    const courtRepository = new InMemoryCourtRepository();
    const useCase = new CreateCourtUseCase({ courtRepository });

    const promise = useCase.execute({
      ownerId: 'owner-1',
      name: testCase.name,
      sport: testCase.sport,
      address: testCase.address,
      pricePerHourInCents: testCase.price,
      openingHour: testCase.open,
      closingHour: testCase.close,
    });

    await expect(promise).rejects.toBeInstanceOf(InvalidCourtDataError);
    await expect(promise).rejects.toThrow(testCase.expectedMessage);
  });
});
