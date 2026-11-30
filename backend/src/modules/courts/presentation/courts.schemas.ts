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
