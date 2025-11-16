import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest, { params }: { params: { resource: string[] } }) {
  const resource = params.resource[0];
  const searchParams = new URL(request.url).searchParams;
  const cursor = searchParams.get("cursor");
  const takeCount = 10;

  try {
    const records = await prisma[resource].findMany({
      orderBy: [{ id: 'asc' }],
      take: takeCount,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
    });

    const nextCursor = records.length === takeCount ? records[records.length - 1].id : null;

    return Response.json({ data: records, nextCursor });
  } catch (error) {
    console.error(`Failed to fetch ${resource}`, error);
    return Response.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { resource: string[] } }) {
  const resource = params.resource[0];
  const body = await request.json();

  try {
    const record = await prisma[resource].create({ data: body });
    return Response.json(record, { status: 201 });
  } catch (error) {
    console.error(`Failed to create ${resource}`, error);
    return Response.json({ error: "Failed to create data" }, { status: 500 });
  }
}

// Можно добавить PUT, DELETE и прочие методы по аналогии
