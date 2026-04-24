import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().optional(),
  date: z.string().optional(),
});

export async function POST(
  req: Request,
  props: { params: Promise<{ tripId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { tripId } = await props.params;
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

  const lastDay = await db.tripDay.findFirst({
    where: { tripId },
    orderBy: { dayNumber: "desc" },
  });

  const nextNumber = (lastDay?.dayNumber ?? 0) + 1;

  const day = await db.tripDay.create({
    data: {
      tripId,
      dayNumber: nextNumber,
      title: parsed.data.title,
      date: parsed.data.date ? new Date(parsed.data.date) : null,
    },
    include: { activities: true },
  });

  return NextResponse.json(day);
}
