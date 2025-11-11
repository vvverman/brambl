-- CreateEnum
CREATE TYPE "AspectRatio" AS ENUM ('VERTICAL_9_16', 'HORIZONTAL_4_3', 'SQUARE_1_1', 'VERTICAL_3_4', 'TEXT_ONLY');

-- AlterTable
ALTER TABLE "posts" ADD COLUMN "aspectRatio" "AspectRatio" NOT NULL DEFAULT 'VERTICAL_9_16';
