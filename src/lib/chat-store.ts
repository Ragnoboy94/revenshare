import { randomUUID } from "crypto";
import { ensureAppSchema, getDb } from "@/lib/db";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  at: string;
  weak?: boolean;
};

export type ChatSession = {
  id: string;
  createdAt: string;
  updatedAt: string;
  ip: string;
  weakStreak: number;
  messages: ChatMessage[];
};

/** Лимиты, чтобы не раздувать диск на VPS. */
const MAX_SESSIONS = 200;
const MAX_MESSAGES = 40;

type SessionRow = {
  id: string;
  created_at: string;
  updated_at: string;
  ip: string;
  weak_streak: number;
};

type MessageRow = {
  role: string;
  content: string;
  at: string;
  weak: number | null;
  seq: number;
};

function loadMessages(sessionId: string): ChatMessage[] {
  const rows = getDb()
    .prepare(
      `SELECT role, content, at, weak, seq
       FROM chat_messages
       WHERE session_id = ?
       ORDER BY seq ASC`,
    )
    .all(sessionId) as MessageRow[];
  return rows.map((row) => ({
    role: row.role === "assistant" ? "assistant" : "user",
    content: row.content,
    at: row.at,
    ...(row.weak ? { weak: true as const } : {}),
  }));
}

function rowToSession(row: SessionRow): ChatSession {
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ip: row.ip,
    weakStreak: row.weak_streak,
    messages: loadMessages(row.id),
  };
}

function pruneOldSessions(): void {
  const db = getDb();
  const keep = db
    .prepare(
      `SELECT id FROM chat_sessions ORDER BY updated_at DESC LIMIT ?`,
    )
    .all(MAX_SESSIONS) as { id: string }[];
  if (keep.length < MAX_SESSIONS) return;
  const placeholders = keep.map(() => "?").join(",");
  db.prepare(
    `DELETE FROM chat_sessions WHERE id NOT IN (${placeholders})`,
  ).run(...keep.map((k) => k.id));
}

export function isSessionId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(value);
}

export type ChatSessionSummary = {
  id: string;
  createdAt: string;
  updatedAt: string;
  ip: string;
  messageCount: number;
  preview: string;
};

/** Список для админки — без загрузки всех сообщений (N+1). */
export async function listChatSummaries(): Promise<ChatSessionSummary[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT
         s.id,
         s.created_at,
         s.updated_at,
         s.ip,
         (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id) AS message_count,
         (
           SELECT m.content FROM chat_messages m
           WHERE m.session_id = s.id AND m.role = 'user'
           ORDER BY m.seq DESC
           LIMIT 1
         ) AS preview
       FROM chat_sessions s
       ORDER BY s.updated_at DESC`,
    )
    .all() as Array<{
      id: string;
      created_at: string;
      updated_at: string;
      ip: string;
      message_count: number;
      preview: string | null;
    }>;

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ip: row.ip,
    messageCount: Number(row.message_count) || 0,
    preview: (row.preview || "—").slice(0, 120),
  }));
}

export async function listChatSessions(): Promise<ChatSession[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, created_at, updated_at, ip, weak_streak
       FROM chat_sessions
       ORDER BY updated_at DESC`,
    )
    .all() as SessionRow[];
  if (rows.length === 0) return [];

  const messages = getDb()
    .prepare(
      `SELECT session_id, role, content, at, weak, seq
       FROM chat_messages
       WHERE session_id IN (${rows.map(() => "?").join(",")})
       ORDER BY session_id ASC, seq ASC`,
    )
    .all(...rows.map((r) => r.id)) as Array<MessageRow & { session_id: string }>;

  const bySession = new Map<string, ChatMessage[]>();
  for (const row of messages) {
    const list = bySession.get(row.session_id) ?? [];
    list.push({
      role: row.role === "assistant" ? "assistant" : "user",
      content: row.content,
      at: row.at,
      ...(row.weak ? { weak: true as const } : {}),
    });
    bySession.set(row.session_id, list);
  }

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ip: row.ip,
    weakStreak: row.weak_streak,
    messages: bySession.get(row.id) ?? [],
  }));
}

export async function getChatSession(id: string): Promise<ChatSession | null> {
  ensureAppSchema();
  const row = getDb()
    .prepare(
      `SELECT id, created_at, updated_at, ip, weak_streak
       FROM chat_sessions WHERE id = ?`,
    )
    .get(id) as SessionRow | undefined;
  return row ? rowToSession(row) : null;
}

export async function deleteChatSessions(ids: string[]): Promise<number> {
  ensureAppSchema();
  const want = ids.filter(Boolean);
  if (want.length === 0) return 0;
  const db = getDb();
  const del = db.prepare(`DELETE FROM chat_sessions WHERE id = ?`);
  const tx = db.transaction((list: string[]) => {
    let removed = 0;
    for (const id of list) {
      removed += del.run(id).changes;
    }
    return removed;
  });
  return tx(want);
}

export async function clearAllChatSessions(): Promise<number> {
  ensureAppSchema();
  const db = getDb();
  const count = (
    db.prepare(`SELECT COUNT(*) AS n FROM chat_sessions`).get() as { n: number }
  ).n;
  if (count === 0) return 0;
  db.exec(`DELETE FROM chat_messages; DELETE FROM chat_sessions;`);
  return count;
}

export async function appendChatTurn(input: {
  sessionId?: string;
  ip: string;
  userText: string;
  assistantText: string;
  weak: boolean;
}): Promise<ChatSession> {
  ensureAppSchema();
  const db = getDb();
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    let sessionId =
      input.sessionId && isSessionId(input.sessionId)
        ? input.sessionId
        : undefined;
    let existing = sessionId
      ? (db
          .prepare(
            `SELECT id, created_at, updated_at, ip, weak_streak
             FROM chat_sessions WHERE id = ?`,
          )
          .get(sessionId) as SessionRow | undefined)
      : undefined;

    if (!existing) {
      sessionId = sessionId || randomUUID();
      db.prepare(
        `INSERT INTO chat_sessions (id, created_at, updated_at, ip, weak_streak)
         VALUES (?, ?, ?, ?, 0)`,
      ).run(sessionId, now, now, input.ip || "");
      existing = {
        id: sessionId,
        created_at: now,
        updated_at: now,
        ip: input.ip || "",
        weak_streak: 0,
      };
    }

    const weakStreak = input.weak ? existing.weak_streak + 1 : 0;
    db.prepare(
      `UPDATE chat_sessions
       SET updated_at = ?, ip = ?, weak_streak = ?
       WHERE id = ?`,
    ).run(now, input.ip || existing.ip, weakStreak, existing.id);

    const maxSeq = (
      db
        .prepare(
          `SELECT COALESCE(MAX(seq), -1) AS m FROM chat_messages WHERE session_id = ?`,
        )
        .get(existing.id) as { m: number }
    ).m;

    const insertMsg = db.prepare(`
      INSERT INTO chat_messages (session_id, role, content, at, weak, seq)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertMsg.run(
      existing.id,
      "user",
      input.userText.slice(0, 300),
      now,
      null,
      maxSeq + 1,
    );
    insertMsg.run(
      existing.id,
      "assistant",
      input.assistantText.slice(0, 2000),
      now,
      input.weak ? 1 : null,
      maxSeq + 2,
    );

    const count = (
      db
        .prepare(
          `SELECT COUNT(*) AS n FROM chat_messages WHERE session_id = ?`,
        )
        .get(existing.id) as { n: number }
    ).n;
    if (count > MAX_MESSAGES) {
      const cut = count - MAX_MESSAGES;
      db.prepare(
        `DELETE FROM chat_messages
         WHERE session_id = ?
           AND id IN (
             SELECT id FROM chat_messages
             WHERE session_id = ?
             ORDER BY seq ASC
             LIMIT ?
           )`,
      ).run(existing.id, existing.id, cut);
    }

    pruneOldSessions();
    return existing.id;
  });

  const id = tx();
  const session = await getChatSession(id);
  if (!session) throw new Error("chat session missing after write");
  return session;
}
