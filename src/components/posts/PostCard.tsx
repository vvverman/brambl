"use client";

import { useState, useEffect, useRef } from "react";
import { PostData } from "@/lib/types";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import { useSession } from "@/app/(main)/SessionProvider";
import { MessageSquare } from "lucide-react";

interface PostCardProps {
  post: PostData;
}

const baseFont = "Roboto, sans-serif";

export default function PostCard({ post }: PostCardProps) {
  const { user } = useSession();
  const coverUrl = post.coverUrl || (post.attachments.length > 0 ? post.attachments[0].url : null);
  const [isVertical, setIsVertical] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (coverUrl && imgRef.current) {
      const img = imgRef.current;
      const handleLoad = () => {
        const aspectRatio = img.naturalWidth / img.naturalHeight;
        // Проверяем соотношение 9:16 (0.5625) с небольшой погрешностью
        setIsVertical(aspectRatio < 0.65);
      };
      
      if (img.complete) {
        handleLoad();
      } else {
        img.addEventListener('load', handleLoad);
        return () => img.removeEventListener('load', handleLoad);
      }
    }
  }, [coverUrl]);

  const textLineClamp = isVertical ? 2 : 4;

  return (
    <article
      className="relative overflow-hidden rounded-2xl w-full flex flex-col bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]"
      style={{
        fontFamily: baseFont,
        fontSize: "13px",
        lineHeight: "17px",
      }}
    >
      <Link
        href={`/posts/${post.id}`}
        className="absolute inset-0 z-20"
        aria-label="Открыть пост"
        tabIndex={-1}
      />

      {coverUrl && (
        <div className="relative w-full bg-[hsl(var(--card))] rounded-2xl">
          <img
            ref={imgRef}
            src={coverUrl}
            alt="Обложка поста"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderRadius: isVertical ? "1rem" : undefined,
              borderTopLeftRadius: "0.75rem",
              borderTopRightRadius: "0.75rem",
            }}
            draggable={false}
          />
          
          {/* Градиент для вертикальных обложек */}
          {isVertical && (
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "50%",
                background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
                borderRadius: "0 0 1rem 1rem",
              }}
            />
          )}

          {/* Контент поверх для вертикальных обложек */}
          {isVertical && (
            <div 
              className="absolute bottom-0 left-0 right-0 flex flex-col gap-1 px-3 py-1.5 z-30"
              style={{ color: "#fff" }}
            >
              <div className="flex flex-col mb-1">
                <span
                  className="font-bold"
                  style={{
                    fontFamily: baseFont,
                    fontSize: "13px",
                    lineHeight: "17px",
                    color: "#fff",
                  }}
                >
                  {post.user.displayName}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <UserTooltip user={post.user}>
                    <Link href={`/users/${post.user.username}`} className="relative z-40">
                      <UserAvatar avatarUrl={post.user.avatarUrl} size={24} />
                    </Link>
                  </UserTooltip>
                  <Link
                    href={`/users/${post.user.username}`}
                    className="relative z-40 hover:underline font-extralight"
                    style={{
                      fontFamily: baseFont,
                      fontSize: "13px",
                      lineHeight: "17px",
                      color: "#fff",
                    }}
                  >
                    @{post.user.username}
                  </Link>
                </div>
              </div>

              <div
                className="break-words font-extralight"
                style={{
                  fontFamily: baseFont,
                  fontSize: "13px",
                  lineHeight: "17px",
                  display: "-webkit-box",
                  WebkitLineClamp: textLineClamp,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: "#fff",
                }}
              >
                {post.content}
              </div>

              <div
                className="flex items-center justify-between mt-1 font-extralight"
                style={{
                  fontFamily: baseFont,
                  fontSize: "13px",
                  lineHeight: "17px",
                  color: "#fff",
                }}
              >
                <div className="flex items-center gap-4">
                  <LikeButton
                    postId={post.id}
                    initialState={{
                      likes: post._count.likes,
                      isLikedByUser: post.likes.some((like) => like.userId === user.id),
                    }}
                  />
                  <div className="flex items-center gap-1">
                    <MessageSquare className="size-5" />
                    <span>{post._count.comments}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <BookmarkButton
                    postId={post.id}
                    initialState={{
                      isBookmarkedByUser: post.bookmarks.some((b) => b.userId === user.id),
                    }}
                    className="relative"
                  />
                  {post.user.id === user.id && (
                    <PostMoreButton post={post} className="relative" />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Контент под обложкой для не-вертикальных или без обложки */}
      {!isVertical && (
        <div className="flex flex-col gap-1 w-full px-3 py-1.5 bg-[hsl(var(--card))] rounded-b-2xl">
          <div className="flex flex-col mb-1">
            <span
              className="font-bold"
              style={{
                fontFamily: baseFont,
                fontSize: "13px",
                lineHeight: "17px",
              }}
            >
              {post.user.displayName}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <Link href={`/users/${post.user.username}`} className="relative z-40">
                  <UserAvatar avatarUrl={post.user.avatarUrl} size={24} />
                </Link>
              </UserTooltip>
              <Link
                href={`/users/${post.user.username}`}
                className="relative z-40 hover:underline font-extralight"
                style={{
                  fontFamily: baseFont,
                  fontSize: "13px",
                  lineHeight: "17px",
                }}
              >
                @{post.user.username}
              </Link>
            </div>
          </div>

          <div
            className="break-words font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: "17px",
              display: "-webkit-box",
              WebkitLineClamp: textLineClamp,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {post.content}
          </div>

          <div
            className="flex items-center justify-between mt-1 font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: "17px",
            }}
          >
            <div className="flex items-center gap-4">
              <LikeButton
                postId={post.id}
                initialState={{
                  likes: post._count.likes,
                  isLikedByUser: post.likes.some((like) => like.userId === user.id),
                }}
              />
              <div className="flex items-center gap-1">
                <MessageSquare className="size-5" />
                <span>{post._count.comments}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BookmarkButton
                postId={post.id}
                initialState={{
                  isBookmarkedByUser: post.bookmarks.some((b) => b.userId === user.id),
                }}
                className="relative"
              />
              {post.user.id === user.id && (
                <PostMoreButton post={post} className="relative" />
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
