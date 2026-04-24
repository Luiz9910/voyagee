import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  stayAddress: z.string().optional().nullable(),
  stayLat: z.number().optional().nullable(),
  stayLng: z.number().optional().nullable(),
});

export async function PATCH(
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
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const trip = await db.trip.update({
    where: { id: tripId },
    data: parsed.data,
  });

  return NextResponse.json(trip);
}
