import { z } from 'zod';

export const createBookingBodySchema = z.object({
  courtId: z
    .string({
      required_error: 'Informe a quadra.',
      invalid_type_error: 'Informe a quadra.',
    })
    .trim()
    .min(1, { message: 'Informe a quadra.' }),
  start: z
    .string({
      required_error: 'Informe uma data/hora inicial válida no formato ISO 8601.',
      invalid_type_error: 'Informe uma data/hora inicial válida no formato ISO 8601.',
    })
    .datetime({
      offset: true,
      message: 'Informe uma data/hora inicial válida no formato ISO 8601.',
    }),
});
