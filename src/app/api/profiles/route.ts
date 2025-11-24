import { NextRequest, NextResponse } from "next/server";
import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

const ALLOWED_TYPES = ["PERSONAL", "DATING", "CRAFTSMAN", "BUSINESS"] as const;
type ProfileType = (typeof ALLOWED_TYPES)[number];

const ALLOWED_BUSINESS_SUBTYPES = ["PLACE", "SHOP", "COMPANY", "WORKSHOP", "OTHER"] as const;
type BusinessSubtype = (typeof ALLOWED_BUSINESS_SUBTYPES)[number];

// Получить все профили текущего аккаунта
export async function GET() {
  try {
    const { user } = await validateRequest();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profiles = await prisma.profile.findMany({
      where: { userId: user.id },
      include: {
        datingProfile: true,
        craftsmanProfile: true,
        businessProfile: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("GET /api/profiles error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Создать новый профиль (DATING / CRAFTSMAN / BUSINESS)
export async function POST(req: NextRequest) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));

    const typeRaw = body.type;
    if (typeof typeRaw !== "string" || !ALLOWED_TYPES.includes(typeRaw as ProfileType)) {
      return NextResponse.json(
        { error: "Invalid or missing profile type" },
        { status: 400 },
      );
    }

    const type = typeRaw as ProfileType;

    // Ограничение: не более 3 бизнес-профилей на аккаунт
    if (type === "BUSINESS") {
      const existingBusinessCount = await prisma.profile.count({
        where: {
          userId: user.id,
          type: "BUSINESS",
        },
      });

      if (existingBusinessCount >= 3) {
        return NextResponse.json(
          { error: "Maximum number of business profiles reached" },
          { status: 400 },
        );
      }
    }

    let businessSubtype: BusinessSubtype | null = null;
    if (type === "BUSINESS") {
      const subtypeRaw = body.businessSubtype;
      if (
        typeof subtypeRaw !== "string" ||
        !ALLOWED_BUSINESS_SUBTYPES.includes(subtypeRaw as BusinessSubtype)
      ) {
        return NextResponse.json(
          { error: "Invalid or missing businessSubtype for BUSINESS profile" },
          { status: 400 },
        );
      }
      businessSubtype = subtypeRaw as BusinessSubtype;
    }

    // Создаём базовый профиль
    const createdProfile = await prisma.profile.create({
      data: {
        userId: user.id,
        type,
        businessSubtype: businessSubtype ?? undefined,
      },
    });

    // В зависимости от типа создаём связанную анкету
    if (type === "DATING") {
      await prisma.datingProfile.create({
        data: {
          profileId: createdProfile.id,
          displayName: body.displayName ?? null,
          about: body.about ?? null,
          city: body.city ?? null,
          searchRadiusKm:
            typeof body.searchRadiusKm === "number" ? body.searchRadiusKm : null,
          age: typeof body.age === "number" ? body.age : null,
          preferredAgeMin:
            typeof body.preferredAgeMin === "number"
              ? body.preferredAgeMin
              : null,
          preferredAgeMax:
            typeof body.preferredAgeMax === "number"
              ? body.preferredAgeMax
              : null,
          gender: typeof body.gender === "string" ? body.gender : null,
          lookingFor:
            typeof body.lookingFor === "string" ? body.lookingFor : null,
          goals: typeof body.goals === "string" ? body.goals : null,
          lifestyle:
            typeof body.lifestyle === "string" ? body.lifestyle : null,
        },
      });
    } else if (type === "CRAFTSMAN") {
      await prisma.craftsmanProfile.create({
        data: {
          profileId: createdProfile.id,
          title: typeof body.title === "string" ? body.title : null,
          category: typeof body.category === "string" ? body.category : null,
          description:
            typeof body.description === "string" ? body.description : null,
          city: typeof body.city === "string" ? body.city : null,
          workFormat:
            typeof body.workFormat === "string" ? body.workFormat : null,
          serviceArea:
            typeof body.serviceArea === "string" ? body.serviceArea : null,
          services:
            typeof body.services === "string" ? body.services : null,
          minPrice:
            typeof body.minPrice === "number" ? body.minPrice : null,
          maxPrice:
            typeof body.maxPrice === "number" ? body.maxPrice : null,
          currency:
            typeof body.currency === "string" ? body.currency : "RUB",
          experienceYears:
            typeof body.experienceYears === "number"
              ? body.experienceYears
              : null,
        },
      });
    } else if (type === "BUSINESS") {
      if (typeof body.name !== "string" || body.name.trim().length === 0) {
        return NextResponse.json(
          { error: "Business name is required" },
          { status: 400 },
        );
      }

      await prisma.businessProfile.create({
        data: {
          profileId: createdProfile.id,
          name: body.name,
          description:
            typeof body.description === "string" ? body.description : null,
          category:
            typeof body.category === "string" ? body.category : null,
          phone: typeof body.phone === "string" ? body.phone : null,
          email: typeof body.email === "string" ? body.email : null,
          website: typeof body.website === "string" ? body.website : null,
          instagram:
            typeof body.instagram === "string" ? body.instagram : null,
          vk: typeof body.vk === "string" ? body.vk : null,
          otherSocial: body.otherSocial ?? null,
          addressLine1:
            typeof body.addressLine1 === "string"
              ? body.addressLine1
              : null,
          addressLine2:
            typeof body.addressLine2 === "string"
              ? body.addressLine2
              : null,
          city: typeof body.city === "string" ? body.city : null,
          postalCode:
            typeof body.postalCode === "string" ? body.postalCode : null,
          country:
            typeof body.country === "string" ? body.country : null,
          workSchedule: body.workSchedule ?? null,
          workFormat:
            typeof body.workFormat === "string" ? body.workFormat : null,
        },
      });
    }

    const fullProfile = await prisma.profile.findUnique({
      where: { id: createdProfile.id },
      include: {
        datingProfile: true,
        craftsmanProfile: true,
        businessProfile: true,
      },
    });

    return NextResponse.json({ profile: fullProfile }, { status: 201 });
  } catch (error) {
    console.error("POST /api/profiles error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
