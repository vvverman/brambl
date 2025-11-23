import { validateRequest } from "@/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FollowButton from "@/components/FollowButton";
import FollowerCount from "@/components/FollowerCount";
import Linkify from "@/components/Linkify";
import UserAllPosts from "./UserAllPosts";
import UserPosts from "./UserPosts";
import UserClipPosts from "./UserClipPosts";
import prisma from "@/lib/prisma";
import { FollowerInfo, getUserDataSelect, UserData } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { formatDate } from "date-fns";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import EditProfileButton from "./EditProfileButton";
import LogoutButton from "./LogoutButton";
import Image from "next/image";
import Link from "next/link";
import avatarPlaceholder from "@/assets/avatar-placeholder.png";
import UserProfileMomentsBar from "./UserProfileMomentsBar";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ username: string }>;
}

const getUser = cache(async (username: string, loggedInUserId: string) => {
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
    },
  });

  if (!user) notFound();

  return user as UserData & {
    following: { followingId: string }[];
  };
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;
  const { user: loggedInUser } = await validateRequest();

  if (!loggedInUser) return {};

  const user = await getUser(username, loggedInUser.id);

  return {
    title: `${user.displayName} (@${user.username})`,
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

  const user = await getUser(username, loggedInUser.id);

  const avatarSrc =
    user.avatarUrl && user.avatarUrl.length > 0
      ? `${user.avatarUrl}?t=${Date.now()}`
      : (avatarPlaceholder as any);

  const profileMomentsAvatarSrc =
    user.avatarUrl && user.avatarUrl.length > 0 ? user.avatarUrl : null;

  const profileLabel =
    user.displayName || user.username || `user-${user.id.slice(0, 4)}`;

  return (
    <main className="w-full min-w-0 px-5">
      <div className="grid w-full min-w-0 gap-8 md:grid-cols-[20%_minmax(0,1fr)]">
        <section className="min-w-0">
          <UserProfile user={user} loggedInUserId={loggedInUser.id} />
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
  };
  loggedInUserId: string;
}

async function UserProfile({ user, loggedInUserId }: UserProfileProps) {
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
          <h1 className="text-3xl font-bold break-words">
            {user.displayName}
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

          {user.bio && (
            <Linkify>
              <div className="mt-2 overflow-hidden whitespace-pre-line break-words text-sm text-[hsl(var(--foreground))]">
                {user.bio}
              </div>
            </Linkify>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          Брамблдень: {formatDate(user.createdAt, "dd.MM.yyyy")}
        </div>
      </div>

      <div className="flex justify-start gap-2">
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
