import { NextResponse } from "next/server";
import { isAdminRequest, verifyAdminPath } from "@/lib/admin-auth";
import {
  clearAllChatSessions,
  deleteChatSessions,
  getChatSession,
  listChatSessions,
} from "@/lib/chat-store";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: Ctx) {
  const { slug } = await context.params;
  if (!verifyAdminPath(slug)) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  if (!(await isAdminRequest())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const session = await getChatSession(id);
    if (!session) {
      return NextResponse.json({ ok: false, error: "Чат не найден" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, session });
  }

  const sessions = await listChatSessions();
  const summary = sessions.map((s) => ({
    id: s.id,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    ip: s.ip,
    messageCount: s.messages.length,
    preview:
      [...s.messages].reverse().find((m) => m.role === "user")?.content.slice(0, 120) ||
      "—",
  }));

  return NextResponse.json({ ok: true, sessions: summary });
}

export async function DELETE(request: Request, context: Ctx) {
  const { slug } = await context.params;
  if (!verifyAdminPath(slug)) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  if (!(await isAdminRequest())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: string; ids?: string[]; all?: boolean } = {};
  try {
    const parsed: unknown = await request.json();
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      body = parsed as { id?: string; ids?: string[]; all?: boolean };
    }
  } catch {
    // empty body — ok if query id
  }

  const urlId = new URL(request.url).searchParams.get("id");
  if (body.all === true) {
    const removed = await clearAllChatSessions();
    return NextResponse.json({ ok: true, removed });
  }

  const ids = [
    ...(Array.isArray(body.ids) ? body.ids : []),
    ...(typeof body.id === "string" ? [body.id] : []),
    ...(urlId ? [urlId] : []),
  ].filter((id): id is string => typeof id === "string" && id.length > 0);

  if (ids.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Нужен id, ids или all: true" },
      { status: 400 },
    );
  }

  const removed = await deleteChatSessions(ids);
  return NextResponse.json({ ok: true, removed });
}
