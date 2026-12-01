import { PrismaClient, Sport } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ARENA_UTC_OFFSET_MS, toArenaDate } from '../src/shared/domain/timezone';

const prisma = new PrismaClient();

const DEMO_USERS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    fullName: 'Lucas Ferreira',
    email: 'usuario1@arenahub.com',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    fullName: 'Camila Rocha',
    email: 'usuario2@arenahub.com',
  },
];

const DEMO_COURTS = [
  {
    id: 'jatiuca',
    name: 'Arena Jatiúca',
    sport: Sport.SOCIETY,
    address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
    pricePerHourInCents: 12000,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Football_match_at_night_from_sideline.jpg/960px-Football_match_at_night_from_sideline.jpg',
    openingHour: 8,
    closingHour: 22,
  },
  {
    id: 'pajucara',
    name: 'Quadra Pajuçara',
    sport: Sport.FUTSAL,
    address: 'R. Jangadeiros Alagoanos, 820 — Pajuçara',
    pricePerHourInCents: 9000,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Halle%2C_Inneres%2C_Sportstrasse%2C_2026_R%C3%A1calm%C3%A1s.jpg/960px-Halle%2C_Inneres%2C_Sportstrasse%2C_2026_R%C3%A1calm%C3%A1s.jpg',
    openingHour: 8,
    closingHour: 22,
  },
  {
    id: 'ponta-verde',
    name: 'Beach Club Ponta Verde',
    sport: Sport.BEACH_TENNIS,
    address: 'Av. Dr. Antônio Gouveia, 145 — Ponta Verde',
    pricePerHourInCents: 8000,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Miami_Beach_-_Tennis_Courts_01.jpg/960px-Miami_Beach_-_Tennis_Courts_01.jpg',
    openingHour: 6,
    closingHour: 20,
  },
  {
    id: 'farol',
    name: 'Ginásio Farol',
    sport: Sport.BASKETBALL,
    address: 'Av. Fernandes Lima, 1200 — Farol',
    pricePerHourInCents: 7000,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Hamersley_indoor_basketball_court_1.jpg/960px-Hamersley_indoor_basketball_court_1.jpg',
    openingHour: 8,
    closingHour: 22,
  },
  {
    id: 'benedito-bentes',
    name: 'Arena Benedito Bentes',
    sport: Sport.VOLLEYBALL,
    address: 'Conj. Benedito Bentes I — Benedito Bentes',
    pricePerHourInCents: 6000,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Bondues_beach_volley_aerodrome.jpg/960px-Bondues_beach_volley_aerodrome.jpg',
    openingHour: 8,
    closingHour: 22,
  },
  {
    id: 'cruz-das-almas',
    name: 'Society Cruz das Almas',
    sport: Sport.SOCIETY,
    address: 'R. Epaminondas Gracindo, 410 — Cruz das Almas',
    pricePerHourInCents: 11000,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/0/0f/Football_Under_Floodlights_-_geograph.org.uk_-_619765.jpg',
    openingHour: 8,
    closingHour: 23,
  },
];

function buildArenaHourOffset(daysOffset: number, arenaHour: number): Date {
  const shiftedNow = new Date(Date.now() + ARENA_UTC_OFFSET_MS);
  return toArenaDate(
    shiftedNow.getUTCFullYear(),
    shiftedNow.getUTCMonth() + 1,
    shiftedNow.getUTCDate() + daysOffset,
    arenaHour,
  );
}

async function seedUsers(): Promise<string> {
  const passwordHash = await bcrypt.hash('arena2026', 10);

  for (const user of DEMO_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { fullName: user.fullName, passwordHash },
      create: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        passwordHash,
      },
    });
  }

  return DEMO_USERS[0].id;
}

async function seedCourts(ownerId: string): Promise<void> {
  for (const court of DEMO_COURTS) {
    await prisma.court.upsert({
      where: { id: court.id },
      update: {
        ownerId,
        name: court.name,
        sport: court.sport,
        address: court.address,
        pricePerHourInCents: court.pricePerHourInCents,
        imageUrl: court.imageUrl,
        openingHour: court.openingHour,
        closingHour: court.closingHour,
      },
      create: { ...court, ownerId },
    });
  }
}

async function seedBookings(userId: string): Promise<void> {
  const sampleBookings = [
    { courtId: 'jatiuca', start: buildArenaHourOffset(-1, 18) },
    { courtId: 'pajucara', start: buildArenaHourOffset(1, 19) },
  ];

  for (const booking of sampleBookings) {
    await prisma.booking.upsert({
      where: {
        courtId_start: {
          courtId: booking.courtId,
          start: booking.start,
        },
      },
      update: { userId, durationMinutes: 60 },
      create: {
        courtId: booking.courtId,
        userId,
        start: booking.start,
        durationMinutes: 60,
      },
    });
  }
}

async function main(): Promise<void> {
  const primaryUserId = await seedUsers();
  await seedCourts(primaryUserId);
  await seedBookings(primaryUserId);
  console.info('Seed concluido: 2 usuarios, 6 quadras e 2 reservas de demonstracao.');
}

main()
  .catch((error: unknown) => {
    console.error('Erro ao executar seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
