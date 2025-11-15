import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const categories = await prisma.category.findMany({
      select: { name: true },
      orderBy: { name: "asc" }
    });
    res.status(200).json({ categories: categories.map(c => c.name) });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Server Error" });
  }
}
