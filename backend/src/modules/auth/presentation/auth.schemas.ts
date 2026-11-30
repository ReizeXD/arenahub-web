import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string({ required_error: 'Informe o nome completo.' }).trim().min(1, {
    message: 'Informe o nome completo.',
  }),
  email: z.string({ required_error: 'Informe um e-mail válido.' }).trim().email({
    message: 'Informe um e-mail válido.',
  }),
  password: z
    .string({
      required_error: 'A senha precisa ter ao menos 8 caracteres, com letra e número.',
    })
    .min(8, { message: 'A senha precisa ter ao menos 8 caracteres, com letra e número.' }),
});

export const loginSchema = z.object({
  email: z.string({ required_error: 'Informe um e-mail válido.' }).trim().email({
    message: 'Informe um e-mail válido.',
  }),
  password: z.string({ required_error: 'Informe a senha.' }).min(1, {
    message: 'Informe a senha.',
  }),
});
