-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "sport" AS ENUM ('FUTSAL', 'SOCIETY', 'VOLLEYBALL', 'BEACH_TENNIS', 'BASKETBALL');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courts" (
    "id" VARCHAR(64) NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "sport" "sport" NOT NULL,
    "address" VARCHAR(255) NOT NULL,
    "price_per_hour_in_cents" INTEGER NOT NULL,
    "image_url" VARCHAR(512) NOT NULL DEFAULT '',
    "opening_hour" INTEGER NOT NULL DEFAULT 8,
    "closing_hour" INTEGER NOT NULL DEFAULT 22,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "courts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL,
    "court_id" VARCHAR(64) NOT NULL,
    "user_id" UUID NOT NULL,
    "start" TIMESTAMPTZ(3) NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "courts_owner_id_idx" ON "courts"("owner_id");

-- CreateIndex
CREATE INDEX "courts_sport_idx" ON "courts"("sport");

-- CreateIndex
CREATE INDEX "bookings_user_id_start_idx" ON "bookings"("user_id", "start");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_court_id_start_key" ON "bookings"("court_id", "start");

-- AddForeignKey
ALTER TABLE "courts" ADD CONSTRAINT "courts_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_court_id_fkey" FOREIGN KEY ("court_id") REFERENCES "courts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Domain integrity CHECK constraints
ALTER TABLE "courts"
  ADD CONSTRAINT "courts_price_positive_chk" CHECK ("price_per_hour_in_cents" > 0),
  ADD CONSTRAINT "courts_operating_hours_chk" CHECK ("opening_hour" >= 0 AND "closing_hour" <= 24 AND "opening_hour" < "closing_hour");

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_duration_minutes_chk" CHECK ("duration_minutes" = 60);
