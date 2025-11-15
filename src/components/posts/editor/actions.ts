"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getPostDataSelect } from "@/lib/types";
import { z } from "zod";
import { Theme } from "@prisma/client";

const submitPostSchema = z.object({
  content: z.string().default(""),
  mediaUrls: z.array(z.object({
    url: z.string().url(),
    type: z.enum(["IMAGE", "VIDEO"]),
  })).default([]),
  coverUrl: z.string().url().optional(),
  theme: z.nativeEnum(Theme),
}).refine(
  (data) => data.content.trim().length > 0 || data.mediaUrls.length > 0,
  "Post must have content or attachments"
);

export async function submitPost(input: unknown) {
  const { user } = await validateRequest();
  if (!user) throw new Error("Unauthorized");

  const { content, mediaUrls, coverUrl, theme } = submitPostSchema.parse(input);

  const newPost = await prisma.post.create({
    data: {
      content: content.trim(),
      userId: user.id,
      coverUrl: coverUrl || null,
      theme,
      attachments: {
        create: mediaUrls.map(({ url, type }) => ({
          url,
          type,
        })),
      },
    },
    select: getPostDataSelect(user.id),
  });

  return newPost;
}
