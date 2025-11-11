"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getPostDataInclude } from "@/lib/types";
import { z } from "zod";

const submitPostSchema = z.object({
  content: z.string().default(""),
  mediaUrls: z.array(z.string().url()).default([]),
  coverUrl: z.string().url().optional(),
}).refine(
  (data) => data.content.trim().length > 0 || data.mediaUrls.length > 0,
  "Post must have content or attachments"
);

export async function submitPost(input: unknown) {
  console.log("submitPost input:", input);

  const { user } = await validateRequest();

  if (!user) throw new Error("Unauthorized");

  const { content, mediaUrls, coverUrl } = submitPostSchema.parse(input);

  console.log("Parsed:", { content, mediaUrls, coverUrl });

  const newPost = await prisma.post.create({
    data: {
      content: content.trim(),
      userId: user.id,
      coverUrl: coverUrl || null,
      attachments: {
        create: mediaUrls.map((url) => ({
          url,
          type: "IMAGE",
        })),
      },
    },
    include: getPostDataInclude(user.id),
  });

  return newPost;
}
