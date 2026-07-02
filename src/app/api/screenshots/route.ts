import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { rooms, roomMembers, screenshots } from "@/lib/db/schema";
import { isStorageConfigured, uploadScreenshot } from "@/lib/storage/objects";

export const runtime = "nodejs";

async function authorizeRoom(userId: string, slug: string) {
  const room = await db.query.rooms.findFirst({ where: eq(rooms.slug, slug) });
  if (!room) return null;
  if (room.ownerId === userId) return room;
  const m = await db.query.roomMembers.findFirst({
    where: and(
      eq(roomMembers.roomId, room.id),
      eq(roomMembers.userId, userId),
    ),
  });
  return m ? room : null;
}

/** POST — upload a composited screenshot (multipart: room, file). */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const slug = form?.get("room");
  const file = form?.get("file");
  if (typeof slug !== "string" || !(file instanceof Blob)) {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const room = await authorizeRoom(session.user.id, slug);
  if (!room) {
    return NextResponse.json({ error: "Not a member." }, { status: 403 });
  }

  // Storage optional: without R2, the client keeps its download — nothing to
  // persist, so tell it the memory wasn't saved to the gallery.
  if (!isStorageConfigured) {
    return NextResponse.json({ stored: false });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `rooms/${room.id}/${crypto.randomUUID()}.png`;

  try {
    await uploadScreenshot(key, buffer, "image/png");
    const [row] = await db
      .insert(screenshots)
      .values({
        roomId: room.id,
        createdBy: session.user.id,
        storageKey: key,
        // `url` holds the canonical key; the gallery signs it at read time.
        url: key,
      })
      .returning();
    return NextResponse.json({ stored: true, id: row!.id });
  } catch (err) {
    console.error("Screenshot upload failed:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

/** GET ?room=slug — list a room's memories for the gallery. */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const slug = new URL(req.url).searchParams.get("room");
  if (!slug) {
    return NextResponse.json({ error: "Missing room." }, { status: 400 });
  }
  const room = await authorizeRoom(session.user.id, slug);
  if (!room) {
    return NextResponse.json({ error: "Not a member." }, { status: 403 });
  }

  const rows = await db.query.screenshots.findMany({
    where: eq(screenshots.roomId, room.id),
    orderBy: desc(screenshots.createdAt),
  });
  return NextResponse.json({ screenshots: rows });
}
