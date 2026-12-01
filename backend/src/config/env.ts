import 'dotenv/config';

function parseCorsOrigins(rawOrigin: string): string[] | '*' {
  const trimmed = rawOrigin.trim();
  if (trimmed === '*' || trimmed === '') {
    return '*';
  }

  return trimmed
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL ?? '',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN ?? 'http://localhost:5173'),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-insecure-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
};
