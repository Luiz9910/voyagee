import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().optional(),
  placeName: z.string().optional(),
  description: z.string().optional(),
  time: z.string().optional(),
  priority: z.number().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  category: z.string().optional(),
});

export async function PATCH(
  req: Request,
  props: { params: Promise<{ tripId: string; activityId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { tripId, activityId } = await props.params;
  const userId = (session.user as { id: string }).id;

  const member = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId } },
  });

  if (!member || member.role === "viewer") {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const activity = await db.activity.update({
    where: { id: activityId },
    data: parsed.data,
  });

  return NextResponse.json(activity);
}

export async function DELETE(
  req: Request,
  props: { params: Promise<{ tripId: string; activityId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { tripId, activityId } = await props.params;
  const userId = (session.user as { id: string }).id;

  const member = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId } },
  });

  if (!member || member.role === "viewer") {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  await db.activity.delete({ where: { id: activityId } });

  return NextResponse.json({ ok: true });
}
