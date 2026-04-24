import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  placeName: z.string().min(1),
  description: z.string().optional(),
  time: z.string().min(1),
  priority: z.number().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  category: z.string().optional(),
});

export async function POST(
  req: Request,
  props: { params: Promise<{ tripId: string; dayId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { tripId, dayId } = await props.params;
  const userId = (session.user as { id: string }).id;

  const member = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId } },
  });

  if (!member || member.role === "viewer") {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const lastActivity = await db.activity.findFirst({
    where: { dayId },
    orderBy: { priority: "desc" },
  });

  const activity = await db.activity.create({
    data: {
      ...parsed.data,
      priority: parsed.data.priority ?? (lastActivity?.priority ?? 0) + 1,
      dayId,
    },
  });

  return NextResponse.json(activity);
}
