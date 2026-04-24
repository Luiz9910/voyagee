import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/prisma";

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

  const { memberId } = await req.json();

  const requester = await db.tripMember.findUnique({
    where: { userId_tripId: { userId, tripId } },
  });

  if (!requester || requester.role !== "owner") {
    return NextResponse.json({ error: "Apenas o dono pode remover membros" }, { status: 403 });
  }

  await db.tripMember.delete({ where: { id: memberId } });

  return NextResponse.json({ ok: true });
}
