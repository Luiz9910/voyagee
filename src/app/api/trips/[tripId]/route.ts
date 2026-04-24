import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";

export async function GET(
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

  if (!member) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      creator: { select: { name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      days: {
        include: { activities: { orderBy: { priority: "asc" } } },
        orderBy: { dayNumber: "asc" },
      },
    },
  });

  if (!trip) {
    return NextResponse.json({ error: "Viagem não encontrada" }, { status: 404 });
  }

  return NextResponse.json({ ...trip, userRole: member.role });
}

export async function DELETE(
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

  if (!member || member.role !== "owner") {
    return NextResponse.json({ error: "Apenas o dono pode excluir" }, { status: 403 });
  }

  await db.trip.delete({ where: { id: tripId } });

  return NextResponse.json({ ok: true });
}
