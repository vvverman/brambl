import { Prisma } from "@prisma/client";

/** Бизнес-тип поста по kind: POST / MOMENT / CLIP / CIRCLE */
export type PostKind = "POST" | "MOMENT" | "CLIP" | "CIRCLE";

/**
 * Легаси-алиас для совместимости с кодом, который импортирует PostType.
 * Фактически равен PostKind.
 */
export type PostType = PostKind;

export function getUserDataSelect(loggedInUserId: string) {
  return {
    id: true,
    username: true,
    displayName: false,
    avatarUrl: true,
    bio: true,
    createdAt: true,
    followers: {
      where: {
        followerId: loggedInUserId,
      },
      select: {
        followerId: true,
      },
    },
    _count: {
      select: {
        posts: true,
        followers: true,
      },
    },
  } satisfies Prisma.UserSelect;
}

export type UserData = Prisma.UserGetPayload<{
  select: ReturnType<typeof getUserDataSelect>;
}>;

export function getPostDataSelect(loggedInUserId: string) {
  return {
    id: true,
    coverUrl: true,
    circleCrop: true,
    content: true,
    title: true,
    createdAt: true,
    aspectRatio: true,
    type: true,   // сырое поле из базы, больше не используем в бизнес-логике
    kind: true,   // новый главный тип: POST / MOMENT / CLIP / CIRCLE
    user: { select: getUserDataSelect(loggedInUserId) },
    attachments: true,
    // Категории поста через join-таблицу PostCategory -> Category
    categories: {
      select: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    },
    likes: {
      where: { userId: loggedInUserId },
      select: { userId: true },
    },
    bookmarks: {
      where: { userId: loggedInUserId },
      select: { userId: true },
    },
    _count: {
      select: { likes: true, comments: true, views: true },
    },
  } satisfies Prisma.PostSelect;
}

// Базовый тип от Prisma (type/kind: string), сверху сужаем kind до PostKind
type BasePostData = Prisma.PostGetPayload<{
  select: ReturnType<typeof getPostDataSelect>;
}>;

export type CircleCrop = {
  x: number;
  y: number;
  scale: number;
};

export type PostData = BasePostData & {
  kind: PostKind;
  circleCrop: CircleCrop | null;
};

export interface PostsPage {
  posts: PostData[];
  nextCursor: string | null;
}

export function getCommentDataSelect(loggedInUserId: string) {
  return {
    id: true,
    content: true,
    createdAt: true,
    user: { select: getUserDataSelect(loggedInUserId) },
  } satisfies Prisma.CommentSelect;
}

export type CommentData = Prisma.CommentGetPayload<{
  select: ReturnType<typeof getCommentDataSelect>;
}>;

export interface CommentsPage {
  comments: CommentData[];
  previousCursor: string | null;
}

export const notificationsSelect = {
  id: true,
  issuer: {
    select: {
      username: true,
      displayName: false,
      avatarUrl: true,
    },
  },
  post: {
    select: {
      content: true,
    },
  },
} satisfies Prisma.NotificationSelect;

export type NotificationData = Prisma.NotificationGetPayload<{
  select: typeof notificationsSelect;
}>;

export interface NotificationsPage {
  notifications: NotificationData[];
  nextCursor: string | null;
}

export interface FollowerInfo {
  followers: number;
  isFollowedByUser: boolean;
}

export interface LikeInfo {
  likes: number;
  isLikedByUser: boolean;
}

export interface BookmarkInfo {
  isBookmarkedByUser: boolean;
}

export interface NotificationCountInfo {
  unreadCount: number;
}

export interface MessageCountInfo {
  unreadCount: number;
}
