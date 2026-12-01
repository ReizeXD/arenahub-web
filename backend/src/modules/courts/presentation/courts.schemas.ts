import { z } from 'zod';
import { SPORTS } from '../domain/Court';

function emptyStringToUndefined(value: unknown): unknown {
  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }
  return value;
}

export const listCourtsQuerySchema = z.object({
  sport: z.preprocess(
    emptyStringToUndefined,
    z
      .enum(SPORTS, {
        errorMap: () => ({ message: 'Modalidade esportiva inválida.' }),
      })
      .optional(),
  ),
  q: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
});

export const courtIdParamSchema = z.object({
  id: z.string().trim().min(1, { message: 'Identificador da quadra inválido.' }),
});

export const availabilityQuerySchema = z.object({
  date: z
    .string({
      required_error: 'Informe uma data válida no formato YYYY-MM-DD.',
      invalid_type_error: 'Informe uma data válida no formato YYYY-MM-DD.',
    })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: 'Informe uma data válida no formato YYYY-MM-DD.',
    }),
});

export const createCourtBodySchema = z.object({
  name: z
    .string({
      required_error: 'Informe um nome válido para a quadra.',
      invalid_type_error: 'Informe um nome válido para a quadra.',
    })
    .trim()
    .min(1, { message: 'Informe um nome válido para a quadra.' }),
  sport: z.enum(SPORTS, {
    errorMap: () => ({ message: 'Modalidade esportiva inválida.' }),
  }),
  address: z
    .string({
      required_error: 'Informe o endereço da quadra.',
      invalid_type_error: 'Informe o endereço da quadra.',
    })
    .trim()
    .min(1, { message: 'Informe o endereço da quadra.' }),
  pricePerHourInCents: z
    .number({
      required_error: 'O valor por hora deve ser maior que zero.',
      invalid_type_error: 'O valor por hora deve ser maior que zero.',
    })
    .int({ message: 'O valor por hora deve ser maior que zero.' }),
  imageUrl: z.string().optional().default(''),
  openingHour: z
    .number({
      required_error: 'Informe o horário de abertura.',
      invalid_type_error: 'Informe o horário de abertura.',
    })
    .int({ message: 'Informe o horário de abertura.' }),
  closingHour: z
    .number({
      required_error: 'Informe o horário de fechamento.',
      invalid_type_error: 'Informe o horário de fechamento.',
    })
    .int({ message: 'Informe o horário de fechamento.' }),
});

export const updateCourtBodySchema = createCourtBodySchema;
