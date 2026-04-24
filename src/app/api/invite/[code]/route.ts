import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";

export async function POST(
  req: Request,
  props: { params: Promise<{ code: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { code } = await props.params;
  const userId = (session.user as { id: string }).id;

  const trip = await db.trip.findUnique({
    where: { inviteCode: code },
  });

  if (!trip) {
    return NextResponse.json({ error: "Convite inválido" }, { status: 404 });
  }

  const existing = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId: trip.id } },
  });

  if (existing) {
    return NextResponse.json({ tripId: trip.id, alreadyMember: true });
  }

  await db.tripMember.create({
    data: { userId, tripId: trip.id, role: "editor" },
  });

  return NextResponse.json({ tripId: trip.id, alreadyMember: false });
}
