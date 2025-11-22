-- AlterTable
ALTER TABLE "moments" ADD COLUMN     "durationMs" INTEGER,
ADD COLUMN     "groupId" TEXT,
ADD COLUMN     "overlayJson" JSONB;

-- CreateTable
CREATE TABLE "moment_views" (
    "userId" TEXT NOT NULL,
    "momentId" TEXT NOT NULL,
    "firstViewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "moment_views_userId_momentId_key" ON "moment_views"("userId", "momentId");

-- AddForeignKey
ALTER TABLE "moment_views" ADD CONSTRAINT "moment_views_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moment_views" ADD CONSTRAINT "moment_views_momentId_fkey" FOREIGN KEY ("momentId") REFERENCES "moments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
