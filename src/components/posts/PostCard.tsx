"use client";

import { useRef, useLayoutEffect, useState } from "react";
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
const LINE_HEIGHT_PX = 17;

type PostType = "NO_COVER" | "RATIO_4_3" | "RATIO_1_1" | "RATIO_3_4" | "RATIO_9_16";

export default function PostCard({ post }: PostCardProps) {
  const { user } = useSession();
  const coverUrl = post.coverUrl || (post.attachments.length > 0 ? post.attachments[0].url : null);
  const [postType, setPostType] = useState<PostType>("NO_COVER");

  const cardRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const [maxCardHeight, setMaxCardHeight] = useState<number | undefined>(undefined);
  const [lineClamp, setLineClamp] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (!coverUrl && cardRef.current && controlsRef.current) {
      const width = cardRef.current.offsetWidth;
      const maxHeight = width * 16 / 9;
      const controlsHeight = controlsRef.current.offsetHeight;
      // также учитываем автора и отступы, примерно 52px
      const availableTextHeight = maxHeight - controlsHeight - 52; 
      setMaxCardHeight(maxHeight);
      // вычисляем сколько строк поместится
      const lines = Math.max(1, Math.floor(availableTextHeight / LINE_HEIGHT_PX));
      setLineClamp(lines);
    } else {
      setMaxCardHeight(undefined);
      setLineClamp(undefined);
    }
  }, [coverUrl, post.content]);

  useLayoutEffect(() => {
    if (!coverUrl) {
      setPostType("NO_COVER");
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      const aspectRatio = img.naturalWidth / img.naturalHeight;
      if (Math.abs(aspectRatio - 4 / 3) < 0.05) setPostType("RATIO_4_3");
      else if (Math.abs(aspectRatio - 1) < 0.05) setPostType("RATIO_1_1");
      else if (Math.abs(aspectRatio - 3 / 4) < 0.05) setPostType("RATIO_3_4");
      else if (Math.abs(aspectRatio - 9 / 16) < 0.05) setPostType("RATIO_9_16");
      else setPostType("RATIO_1_1");
    };
    img.src = coverUrl;
  }, [coverUrl]);

  return (
    <article ref={cardRef}
      className="relative overflow-hidden rounded-2xl w-full flex flex-col bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]"
      style={{
        fontFamily: baseFont,
        fontSize: "13px",
        lineHeight: `${LINE_HEIGHT_PX}px`,
        maxHeight: !coverUrl ? maxCardHeight : undefined
      }}>
      <Link href={`/posts/${post.id}`} className="absolute inset-0 z-20" aria-label="Открыть пост" tabIndex={-1} />
      
      {/* Только для постов без обложки */}
      {postType === "NO_COVER" && (
        <div className="flex flex-col gap-1 w-full px-3 py-1.5">
          <div className="flex flex-col mb-1">
            <span className="font-bold" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
              {post.user.displayName}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <Link href={`/users/${post.user.username}`} className="relative z-40">
                  <UserAvatar avatarUrl={post.user.avatarUrl} size={24} />
                </Link>
              </UserTooltip>
              <Link href={`/users/${post.user.username}`} className="relative z-40 hover:underline font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
                @{post.user.username}
              </Link>
            </div>
          </div>
          {/* Обрезка текста по высоте и строкам */}
          <div
            className="break-words font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: `${LINE_HEIGHT_PX}px`,
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: lineClamp || 1,
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
            {post.content}
          </div>
          <div ref={controlsRef} className="flex items-center justify-between mt-1 font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
            <div className="flex items-center gap-4">
              <LikeButton postId={post.id} initialState={{ likes: post._count.likes, isLikedByUser: post.likes.some((like) => like.userId === user.id) }} />
              <div className="flex items-center gap-1">
                <MessageSquare className="size-5" />
                <span>{post._count.comments}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BookmarkButton postId={post.id} initialState={{ isBookmarkedByUser: post.bookmarks.some(b => b.userId === user.id) }} className="relative" />
              {post.user.id === user.id && <PostMoreButton post={post} className="relative" />}
            </div>
          </div>
        </div>
      )}
      
      {["RATIO_4_3", "RATIO_1_1", "RATIO_3_4"].includes(postType) && coverUrl && (
        <>
          <div className="relative w-full bg-[hsl(var(--card))] rounded-t-2xl">
            <img src={coverUrl} alt="Обложка поста" style={{ width: "100%", height: "auto", display: "block", borderTopLeftRadius: "0.75rem", borderTopRightRadius: "0.75rem" }} draggable={false} />
          </div>
          <div className="flex flex-col gap-1 w-full px-3 py-1.5 bg-[hsl(var(--card))] rounded-b-2xl">
            <div className="flex flex-col mb-1">
              <span className="font-bold" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>{post.user.displayName}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <UserTooltip user={post.user}>
                  <Link href={`/users/${post.user.username}`} className="relative z-40"><UserAvatar avatarUrl={post.user.avatarUrl} size={24} /></Link>
                </UserTooltip>
                <Link href={`/users/${post.user.username}`} className="relative z-40 hover:underline font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>@{post.user.username}</Link>
              </div>
            </div>
            <div className="break-words font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px`, display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis" }}>{post.content}</div>
            <div className="flex items-center justify-between mt-1 font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
              <div className="flex items-center gap-4">
                <LikeButton postId={post.id} initialState={{ likes: post._count.likes, isLikedByUser: post.likes.some((like) => like.userId === user.id) }} />
                <div className="flex items-center gap-1"><MessageSquare className="size-5" /><span>{post._count.comments}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton postId={post.id} initialState={{ isBookmarkedByUser: post.bookmarks.some(b => b.userId === user.id) }} className="relative" />
                {post.user.id === user.id && <PostMoreButton post={post} className="relative" />}
              </div>
            </div>
          </div>
        </>
      )}
      {postType === "RATIO_9_16" && coverUrl && (
        <div className="relative w-full bg-[hsl(var(--card))] rounded-2xl">
          <img src={coverUrl} alt="Обложка поста" style={{ width: "100%", height: "auto", display: "block", borderRadius: "1rem" }} draggable={false} />
          <div style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
            borderRadius: "0 0 1rem 1rem",
            zIndex: 10
          }} />
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-1 px-3 py-1.5 z-30" style={{ color: "#fff" }}>
            <div className="flex flex-col mb-1">
              <span className="font-bold" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px`, color: "#fff" }}>{post.user.displayName}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <UserTooltip user={post.user}>
                  <Link href={`/users/${post.user.username}`} className="relative z-40"><UserAvatar avatarUrl={post.user.avatarUrl} size={24} /></Link>
                </UserTooltip>
                <Link href={`/users/${post.user.username}`} className="relative z-40 hover:underline font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px`, color: "#fff" }}>@{post.user.username}</Link>
              </div>
            </div>
            <div className="break-words font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px`, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis", color: "#fff" }}>{post.content}</div>
            <div className="flex items-center justify-between mt-1 font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px`, color: "#fff" }}>
              <div className="flex items-center gap-4">
                <LikeButton postId={post.id} initialState={{ likes: post._count.likes, isLikedByUser: post.likes.some((like) => like.userId === user.id) }} />
                <div className="flex items-center gap-1"><MessageSquare className="size-5" /><span>{post._count.comments}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton postId={post.id} initialState={{ isBookmarkedByUser: post.bookmarks.some(b => b.userId === user.id) }} className="relative" />
                {post.user.id === user.id && <PostMoreButton post={post} className="relative" />}
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
