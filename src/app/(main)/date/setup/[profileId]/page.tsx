import prisma from "@/lib/prisma";
import { validateRequest } from "@/auth";
import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { cache } from "react";
import { DatingSetupForm } from "./DatingSetupForm";

interface PageProps {
  params: Promise<{ profileId: string }>;
}

const getDatingProfileForSetup = cache(async (profileId: string, userId: string) => {
  const profile = await prisma.profile.findFirst({
    where: {
      id: profileId,
      userId,
      type: "DATING",
    },
    include: {
      datingProfile: true,
      user: true,
    },
  });

  if (!profile) {
    notFound();
  }

  const { user, datingProfile } = profile;

  return {
    profileId: profile.id,
    user,
    datingProfile,
  };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { profileId } = await params;
  const { user } = await validateRequest();

  if (!user) {
    return {};
  }

  const data = await getDatingProfileForSetup(profileId, user.id);

  const baseName =
    data.datingProfile?.displayName ||
    data.user.displayName ||
    data.user.username ||
    "Профайл для знакомств";

  return {
    title: `${baseName} — анкета знакомств`,
  };
}

export default async function Page({ params }: PageProps) {
  const { profileId } = await params;
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  const data = await getDatingProfileForSetup(profileId, user.id);

  const initialUsername = data.user.username || "";
  const initialDisplayName =
    data.datingProfile?.displayName ||
    data.user.displayName ||
    data.user.username ||
    "";

  return (
    <main className="w-full min-w-0 px-5 py-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">Анкета для знакомств</h1>
          <p className="text-sm text-muted-foreground">
            Расскажи о себе и о том, кого ты ищешь. Эти данные будут видеть люди в разделе знакомств.
          </p>
        </header>

        <DatingSetupForm
          profileId={data.profileId}
          initialUsername={initialUsername}
          initialDisplayName={initialDisplayName}
          initialAbout={data.datingProfile?.about}
          initialCity={data.datingProfile?.city}
          initialAge={data.datingProfile?.age}
          initialPreferredAgeMin={data.datingProfile?.preferredAgeMin}
          initialPreferredAgeMax={data.datingProfile?.preferredAgeMax}
          initialGender={data.datingProfile?.gender}
          initialLookingFor={data.datingProfile?.lookingFor}
          initialGoals={data.datingProfile?.goals}
          initialLifestyle={data.datingProfile?.lifestyle}
          initialSearchRadiusKm={data.datingProfile?.searchRadiusKm}
        />
      </div>
    </main>
  );
}
