-- CreateEnum
CREATE TYPE "ProfileType" AS ENUM ('PERSONAL', 'DATING', 'CRAFTSMAN', 'BUSINESS');

-- CreateEnum
CREATE TYPE "BusinessSubtype" AS ENUM ('PLACE', 'SHOP', 'COMPANY', 'WORKSHOP', 'OTHER');

-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ProfileType" NOT NULL,
    "businessSubtype" "BusinessSubtype",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dating_profiles" (
    "profileId" TEXT NOT NULL,
    "displayName" TEXT,
    "about" TEXT,
    "city" TEXT,
    "searchRadiusKm" INTEGER,
    "age" INTEGER,
    "preferredAgeMin" INTEGER,
    "preferredAgeMax" INTEGER,
    "gender" TEXT,
    "lookingFor" TEXT,
    "goals" TEXT,
    "lifestyle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dating_profiles_pkey" PRIMARY KEY ("profileId")
);

-- CreateTable
CREATE TABLE "craftsman_profiles" (
    "profileId" TEXT NOT NULL,
    "title" TEXT,
    "category" TEXT,
    "description" TEXT,
    "city" TEXT,
    "workFormat" TEXT,
    "serviceArea" TEXT,
    "services" TEXT,
    "minPrice" INTEGER,
    "maxPrice" INTEGER,
    "currency" TEXT DEFAULT 'RUB',
    "experienceYears" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "craftsman_profiles_pkey" PRIMARY KEY ("profileId")
);

-- CreateTable
CREATE TABLE "business_profiles" (
    "profileId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "website" TEXT,
    "instagram" TEXT,
    "vk" TEXT,
    "otherSocial" JSONB,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "country" TEXT,
    "workSchedule" JSONB,
    "workFormat" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "business_profiles_pkey" PRIMARY KEY ("profileId")
);

-- CreateIndex
CREATE INDEX "profiles_userId_type_idx" ON "profiles"("userId", "type");

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dating_profiles" ADD CONSTRAINT "dating_profiles_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "craftsman_profiles" ADD CONSTRAINT "craftsman_profiles_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business_profiles" ADD CONSTRAINT "business_profiles_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
