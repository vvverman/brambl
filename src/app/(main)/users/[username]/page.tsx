import { validateRequest } from "@/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FollowButton from "@/components/FollowButton";
import FollowerCount from "@/components/FollowerCount";
import Linkify from "@/components/Linkify";
import UserPosts from "./UserPosts";
import UserQuotes from "./UserQuotes";
import UserMediaPosts from "./UserMediaPosts";
import UserVideoPosts from "./UserVideoPosts";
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
    },
  });

  if (!user) notFound();

  return user as UserData;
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

  return (
    <main className="w-full min-w-0 px-5">
      <div className="grid w-full min-w-0 gap-8 md:grid-cols-[20%_minmax(0,1fr)]">
        <section className="min-w-0">
          <UserProfile user={user} loggedInUserId={loggedInUser.id} />
        </section>

        <section className="min-w-0">
          {/* Кружок моментов этого профиля над вкладками — ведёт в новый viewer */}
          <div className="mb-4 flex gap-4">
            <Link
              href={`/moments/${user.id}`}
              className="flex flex-col items-center group focus:outline-none"
            >
              <div className="rounded-full p-1 border-2 border-blue-500 group-hover:border-orange-500 transition">
                <Image
                  src={avatarSrc}
                  alt="User moments"
                  width={64}
                  height={64}
                  className="rounded-full w-12 h-12 object-cover"
                />
              </div>
              <span className="mt-1 text-xs text-center">Моменты</span>
            </Link>
          </div>

          <Tabs defaultValue="articles">
            <TabsList className="w-full grid grid-cols-5">
              <TabsTrigger value="articles">Статьи</TabsTrigger>
              <TabsTrigger value="quotes">Цитаты</TabsTrigger>
              <TabsTrigger value="photos">Фото</TabsTrigger>
              <TabsTrigger value="videos">Видео</TabsTrigger>
              <TabsTrigger value="clips">Сторис</TabsTrigger>
            </TabsList>

            <TabsContent value="articles" className="mt-4">
              <UserPosts userId={user.id} loggedInUserId={loggedInUser.id} />
            </TabsContent>

            <TabsContent value="quotes" className="mt-4">
              <UserQuotes userId={user.id} loggedInUserId={loggedInUser.id} />
            </TabsContent>

            <TabsContent value="photos" className="mt-4">
              <UserMediaPosts
                userId={user.id}
                loggedInUserId={loggedInUser.id}
              />
            </TabsContent>

            <TabsContent value="videos" className="mt-4">
              <UserVideoPosts
                userId={user.id}
                loggedInUserId={loggedInUser.id}
              />
            </TabsContent>

            <TabsContent value="clips" className="mt-4">
              <UserClipPosts userId={user.id} loggedInUserId={loggedInUser.id} />
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </main>
  );
}

interface UserProfileProps {
  user: UserData;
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
        </div>
        <div className="text-sm text-muted-foreground">
          Member since {formatDate(user.createdAt, "MMM d, yyyy")}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>
            Posts:{" "}
            <span className="font-semibold">
              {formatNumber(user._count.posts)}
            </span>
          </span>
          <FollowerCount userId={user.id} initialState={followerInfo} />
        </div>
      </div>
      <div className="flex justify-start gap-2">
        {user.id === loggedInUserId ? (
          <>
            <EditProfileButton user={user} />
            <LogoutButton />
          </>
        ) : (
          <FollowButton userId={user.id} initialState={followerInfo} />
        )}
      </div>
      {user.bio && (
        <>
          <hr />
          <Linkify>
            <div className="overflow-hidden whitespace-pre-line break-words text-sm">
              {user.bio}
            </div>
          </Linkify>
        </>
      )}
    </div>
  );
}
