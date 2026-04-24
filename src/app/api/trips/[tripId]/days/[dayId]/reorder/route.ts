import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/lib/prisma";
import { z } from "zod";

const reorderSchema = z.array(
  z.object({
    id: z.string(),
    priority: z.number(),
  })
);

export async function PUT(
  req: Request,
  props: { params: Promise<{ tripId: string; dayId: string }> }
) {
  const session = await auth();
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
  const parsed = reorderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  await Promise.all(
    parsed.data.map((item) =>
      db.activity.update({
        where: { id: item.id },
        data: { priority: item.priority },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
