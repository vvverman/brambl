/*
  Warnings:

  - The `aspectRatio` column on the `posts` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "posts" DROP CONSTRAINT "posts_postCategoryId_fkey";

-- AlterTable
ALTER TABLE "posts" DROP COLUMN "aspectRatio",
ADD COLUMN     "aspectRatio" TEXT NOT NULL DEFAULT 'VERTICAL_9_16';

-- DropTable
DROP TABLE "Category";

-- DropEnum
DROP TYPE "Theme";

-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_postCategoryId_fkey" FOREIGN KEY ("postCategoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
