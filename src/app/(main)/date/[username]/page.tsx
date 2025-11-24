import { validateRequest } from "@/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FollowButton from "@/components/FollowButton";
import FollowerCount from "@/components/FollowerCount";
import Linkify from "@/components/Linkify";
import UserAllPosts from "@/app/(main)/users/[username]/UserAllPosts";
import UserPosts from "@/app/(main)/users/[username]/UserPosts";
import UserClipPosts from "@/app/(main)/users/[username]/UserClipPosts";
import prisma from "@/lib/prisma";
import { FollowerInfo, getUserDataSelect, UserData } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { formatDate } from "date-fns";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import EditProfileButton from "@/app/(main)/users/[username]/EditProfileButton";
import LogoutButton from "@/app/(main)/users/[username]/LogoutButton";
import Image from "next/image";
import Link from "next/link";
import avatarPlaceholder from "@/assets/avatar-placeholder.png";
import UserProfileMomentsBar from "@/app/(main)/users/[username]/UserProfileMomentsBar";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ username: string }>;
}

const getUserWithDating = cache(async (username: string, loggedInUserId: string) => {
  const user = await prisma.user.findFirst({
    where: {
      username: {
        equals: username,
        mode: "insensitive",
      },
    },
    select: {
      ...getUserDataSelect(loggedInUserId),
      displayName: true,
      following: {
        select: {
          followingId: true,
        },
      },
      profiles: {
        where: {
          type: "DATING",
        },
        include: {
          datingProfile: true,
        },
      },
    },
  });

  if (!user) notFound();

  const datingProfile = user.profiles[0]?.datingProfile ?? null;

  return {
    ...(user as UserData & {
      following: { followingId: string }[];
    }),
    datingProfile,
  } as UserData & {
    following: { followingId: string }[];
    datingProfile: any | null;
  };
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;
  const { user: loggedInUser } = await validateRequest();

  if (!loggedInUser) return {};

  const user = await getUserWithDating(username, loggedInUser.id);

  const titleBase =
    user.datingProfile?.displayName ||
    user.displayName ||
    user.username ||
    "Профайл для знакомств";

  return {
    title: `${titleBase} — знакомства`,
  };
}

export default async function Page({ params }: PageProps) {
  const { username } = await params;
  const { user: loggedInUser } = await validateRequest();

  if (!loggedInUser) {
    return (
      <p className="text-destructive">
        You&apos;re not authorized to view this page.
      </p>
    );
  }

  const user = await getUserWithDating(username, loggedInUser.id);

  const avatarSrc =
    user.avatarUrl && user.avatarUrl.length > 0
      ? `${user.avatarUrl}?t=${Date.now()}`
      : (avatarPlaceholder as any);

  const profileMomentsAvatarSrc =
    user.avatarUrl && user.avatarUrl.length > 0 ? user.avatarUrl : null;

  const profileLabel =
    user.datingProfile?.displayName ||
    user.displayName ||
    user.username ||
    `user-${user.id.slice(0, 4)}`;

  return (
    <main className="w-full min-w-0 px-5">
      <div className="grid w-full min-w-0 gap-8 md:grid-cols-[20%_minmax(0,1fr)]">
        <section className="min-w-0">
          <UserProfile
            user={user}
            loggedInUserId={loggedInUser.id}
            datingProfile={user.datingProfile}
          />
        </section>

        <section className="min-w-0">
          {/* Полоса моментов конкретного пользователя над вкладками:
              отдельный кружок для каждого момента */}
          <div className="mb-2">
            <UserProfileMomentsBar
              userId={user.id}
              loggedInUserId={loggedInUser.id}
              avatarSrc={profileMomentsAvatarSrc}
              displayLabel={profileLabel}
            />
          </div>

          <Tabs defaultValue="all">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="all">Всё</TabsTrigger>
              <TabsTrigger value="posts">Посты</TabsTrigger>
              <TabsTrigger value="clips">Клипы</TabsTrigger>
            </TabsList>

            {/* "Всё": все посты пользователя, КРОМЕ моментов (POST + CLIP) в одной масонри-ленте */}
            <TabsContent value="all" className="mt-4">
              <UserAllPosts
                userId={user.id}
                loggedInUserId={loggedInUser.id}
              />
            </TabsContent>

            {/* "Посты": только обычные посты kind === "POST" */}
            <TabsContent value="posts" className="mt-4">
              <UserPosts userId={user.id} loggedInUserId={loggedInUser.id} />
            </TabsContent>

            {/* "Клипы": только посты типа CLIP */}
            <TabsContent value="clips" className="mt-4">
              <UserClipPosts
                userId={user.id}
                loggedInUserId={loggedInUser.id}
              />
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </main>
  );
}

interface UserProfileProps {
  user: UserData & {
    following: { followingId: string }[];
    datingProfile: any | null;
  };
  loggedInUserId: string;
  datingProfile: any | null;
}

async function UserProfile({ user, loggedInUserId, datingProfile }: UserProfileProps) {
  const followerInfo: FollowerInfo = {
    followers: user._count.followers,
    isFollowedByUser: user.followers.some(
      ({ followerId }) => followerId === loggedInUserId,
    ),
  };

  const avatarSrc =
    user.avatarUrl && user.avatarUrl.length > 0
      ? `${user.avatarUrl}?t=${Date.now()}`
      : avatarPlaceholder;

  const followingCount = user.following.length;

  const isOwnProfile = user.id === loggedInUserId;

  const displayName =
    datingProfile?.displayName ||
    user.displayName ||
    user.username ||
    `user-${user.id.slice(0, 4)}`;

  return (
    <div className="h-fit w-full space-y-5 rounded-2xl bg-transparent p-5 shadow-sm">
      <div className="w-full aspect-square overflow-hidden rounded-2xl">
        <Image
          src={avatarSrc}
          alt="User avatar"
          width={600}
          height={600}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">
            Профайл для знакомств
          </div>
          <h1 className="text-3xl font-bold break-words">
            {displayName}
          </h1>
          <div className="text-muted-foreground break-all">@{user.username}</div>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
            <span>
              Записи:{" "}
              <span className="font-semibold">
                {formatNumber(user._count.posts)}
              </span>
            </span>
            <span>
              Подписчики:{" "}
              <span className="font-semibold">
                {formatNumber(user._count.followers)}
              </span>
            </span>
            <span>
              Подписки:{" "}
              <span className="font-semibold">
                {formatNumber(followingCount)}
              </span>
            </span>
          </div>

          {/* Синие кнопки над био для чужих профилей */}
          {!isOwnProfile && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm">
                Сообщение
              </Button>
              <Button size="sm">
                Подписаться
              </Button>
            </div>
          )}

          {/* О себе из анкеты знакомств */}
          {datingProfile?.about && (
            <div className="mt-3">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                О себе (знакомства)
              </div>
              <Linkify>
                <div className="overflow-hidden whitespace-pre-line break-words text-sm text-[hsl(var(--foreground))]">
                  {datingProfile.about}
                </div>
              </Linkify>
            </div>
          )}

          {/* Био из обычного профиля, если есть */}
          {user.bio && (
            <div className="mt-3">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                О себе (основной профайл)
              </div>
              <Linkify>
                <div className="overflow-hidden whitespace-pre-line break-words text-sm text-[hsl(var(--foreground))]">
                  {user.bio}
                </div>
              </Linkify>
            </div>
          )}

          {/* Доп поля анкеты: город, возраст, предпочтения */}
          {(datingProfile?.city ||
            datingProfile?.age ||
            datingProfile?.preferredAgeMin ||
            datingProfile?.preferredAgeMax ||
            datingProfile?.gender ||
            datingProfile?.lookingFor ||
            datingProfile?.goals ||
            datingProfile?.lifestyle ||
            datingProfile?.searchRadiusKm) && (
            <div className="mt-4 space-y-2 text-sm text-[hsl(var(--foreground))]">
              {datingProfile.city && (
                <div>
                  Город:{" "}
                  <span className="font-medium">{datingProfile.city}</span>
                </div>
              )}

              {(datingProfile.age ||
                datingProfile.preferredAgeMin ||
                datingProfile.preferredAgeMax) && (
                <div>
                  {datingProfile.age && (
                    <div>Твой возраст: {datingProfile.age}</div>
                  )}
                  {(datingProfile.preferredAgeMin ||
                    datingProfile.preferredAgeMax) && (
                    <div>
                      Ищешь от {datingProfile.preferredAgeMin ?? "?"} до{" "}
                      {datingProfile.preferredAgeMax ?? "?"}
                    </div>
                  )}
                </div>
              )}

              {(datingProfile.gender ||
                datingProfile.lookingFor ||
                datingProfile.goals) && (
                <div className="space-y-1">
                  {datingProfile.gender && (
                    <div>Кто ты: {datingProfile.gender}</div>
                  )}
                  {datingProfile.lookingFor && (
                    <div>Кого ищешь: {datingProfile.lookingFor}</div>
                  )}
                  {datingProfile.goals && (
                    <div>Цели: {datingProfile.goals}</div>
                  )}
                </div>
              )}

              {datingProfile.searchRadiusKm && (
                <div>
                  Радиус поиска: до {datingProfile.searchRadiusKm} км
                </div>
              )}

              {datingProfile.lifestyle && (
                <div>
                  Образ жизни:{" "}
                  <span className="whitespace-pre-line break-words">
                    {datingProfile.lifestyle}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          Брамблдень: {formatDate(user.createdAt, "dd.MM.yyyy")}
        </div>
      </div>

      <div className="flex justify-start gap-2 mt-4">
        {isOwnProfile ? (
          <>
            <EditProfileButton user={user} />
            <LogoutButton />
          </>
        ) : (
          <FollowButton userId={user.id} initialState={followerInfo} />
        )}
      </div>
    </div>
  );
}
