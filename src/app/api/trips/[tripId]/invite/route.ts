import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";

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
  const { inviteCode } = await req.json();

  const trip = await db.trip.findUnique({
    where: { id: tripId, inviteCode },
  });

  if (!trip) {
    return NextResponse.json({ error: "Código inválido" }, { status: 404 });
  }

  const existing = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId } },
  });

  if (existing) {
    return NextResponse.json({ error: "Você já está nessa viagem" }, { status: 409 });
  }

  await db.tripMember.create({
    data: { userId, tripId, role: "editor" },
  });

  return NextResponse.json({ ok: true });
}
