/*
  Warnings:

  - A unique constraint covering the columns `[postId]` on the table `moments` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PostKind" AS ENUM ('POST', 'MOMENT', 'CLIP');

-- CreateEnum
CREATE TYPE "PostFormat" AS ENUM ('PHOTO', 'VIDEO', 'GALLERY', 'TEXT_ONLY', 'ARTICLE', 'QUOTE');

-- AlterTable
ALTER TABLE "moments" ADD COLUMN     "postId" TEXT;

-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "format" "PostFormat" NOT NULL DEFAULT 'PHOTO',
ADD COLUMN     "kind" "PostKind" NOT NULL DEFAULT 'POST';

-- CreateIndex
CREATE UNIQUE INDEX "moments_postId_key" ON "moments"("postId");

-- AddForeignKey
ALTER TABLE "moments" ADD CONSTRAINT "moments_postId_fkey" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
