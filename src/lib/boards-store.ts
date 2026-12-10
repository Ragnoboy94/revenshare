import { randomBytes, randomUUID } from "crypto";
import { ensureAppSchema, getDb } from "@/lib/db";
import {
  CARD_STATUSES,
  type Board,
  type BoardCard,
  type CardAuthor,
  type CardStatus,
} from "@/lib/boards-shared";

export type {
  Board,
  BoardCard,
  CardAuthor,
  CardStatus,
} from "@/lib/boards-shared";
export {
  CARD_STATUSES,
  CARD_STATUS_LABEL,
  toClientBoard,
} from "@/lib/boards-shared";

type BoardRow = {
  id: string;
  token: string;
  title: string;
  client_name: string;
  demo_slug: string;
  created_at: string;
  updated_at: string;
};

type CardRow = {
  id: string;
  board_id: string;
  title: string;
  body: string;
  status: string;
  author: string;
  reply: string;
  created_at: string;
  updated_at: string;
};

function makeToken(): string {
  return `rc-${randomBytes(12).toString("hex")}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function trimText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function cardFromRow(row: CardRow): BoardCard {
  const status = CARD_STATUSES.includes(row.status as CardStatus)
    ? (row.status as CardStatus)
    : "wish";
  return {
    id: row.id,
    title: row.title,
    body: row.body ?? "",
    status,
    author: row.author === "admin" ? "admin" : "client",
    reply: row.reply ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function loadCards(boardId: string): BoardCard[] {
  const rows = getDb()
    .prepare(
      `SELECT id, board_id, title, body, status, author, reply, created_at, updated_at
       FROM board_cards
       WHERE board_id = ?
       ORDER BY created_at DESC`,
    )
    .all(boardId) as CardRow[];
  return rows.map(cardFromRow);
}

function boardFromRow(row: BoardRow): Board {
  return {
    id: row.id,
    token: row.token,
    title: row.title,
    clientName: row.client_name,
    demoSlug: row.demo_slug,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    cards: loadCards(row.id),
  };
}

export async function listBoards(): Promise<Board[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, token, title, client_name, demo_slug, created_at, updated_at
       FROM boards
       ORDER BY updated_at DESC`,
    )
    .all() as BoardRow[];
  if (rows.length === 0) return [];

  const cards = getDb()
    .prepare(
      `SELECT id, board_id, title, body, status, author, reply, created_at, updated_at
       FROM board_cards
       WHERE board_id IN (${rows.map(() => "?").join(",")})
       ORDER BY created_at DESC`,
    )
    .all(...rows.map((r) => r.id)) as CardRow[];

  const byBoard = new Map<string, BoardCard[]>();
  for (const row of cards) {
    const list = byBoard.get(row.board_id) ?? [];
    list.push(cardFromRow(row));
    byBoard.set(row.board_id, list);
  }

  return rows.map((row) => ({
    id: row.id,
    token: row.token,
    title: row.title,
    clientName: row.client_name,
    demoSlug: row.demo_slug,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    cards: byBoard.get(row.id) ?? [],
  }));
}

export async function getBoardById(id: string): Promise<Board | null> {
  ensureAppSchema();
  const row = getDb()
    .prepare(
      `SELECT id, token, title, client_name, demo_slug, created_at, updated_at
       FROM boards WHERE id = ?`,
    )
    .get(id) as BoardRow | undefined;
  return row ? boardFromRow(row) : null;
}

export async function getBoardByToken(token: string): Promise<Board | null> {
  if (!/^rc-[a-f0-9]{24}$/i.test(token)) return null;
  ensureAppSchema();
  const row = getDb()
    .prepare(
      `SELECT id, token, title, client_name, demo_slug, created_at, updated_at
       FROM boards WHERE token = ?`,
    )
    .get(token) as BoardRow | undefined;
  return row ? boardFromRow(row) : null;
}

export async function getBoardByDemoSlug(
  demoSlug: string,
): Promise<Board | null> {
  const slug = trimText(demoSlug, 64).toLowerCase();
  if (!slug) return null;
  ensureAppSchema();
  const row = getDb()
    .prepare(
      `SELECT id, token, title, client_name, demo_slug, created_at, updated_at
       FROM boards WHERE demo_slug = ?`,
    )
    .get(slug) as BoardRow | undefined;
  return row ? boardFromRow(row) : null;
}

export async function createBoard(input: {
  title: string;
  clientName?: string;
  demoSlug?: string;
}): Promise<Board> {
  ensureAppSchema();
  const title = trimText(input.title, 120);
  if (!title) throw new Error("Нужно название доски");

  const demoSlug = trimText(input.demoSlug, 64).toLowerCase();
  if (demoSlug) {
    const existing = await getBoardByDemoSlug(demoSlug);
    if (existing) throw new Error("Для этого демо кабинет уже есть");
  }

  const stamp = nowIso();
  const board: Board = {
    id: randomUUID(),
    token: makeToken(),
    title,
    clientName: trimText(input.clientName, 120),
    demoSlug,
    createdAt: stamp,
    updatedAt: stamp,
    cards: [],
  };

  getDb()
    .prepare(
      `INSERT INTO boards (id, token, title, client_name, demo_slug, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      board.id,
      board.token,
      board.title,
      board.clientName,
      board.demoSlug,
      board.createdAt,
      board.updatedAt,
    );

  return board;
}

export async function ensureBoardForDemo(input: {
  demoSlug: string;
  title: string;
}): Promise<{ board: Board; created: boolean }> {
  const demoSlug = trimText(input.demoSlug, 64).toLowerCase();
  if (!demoSlug) throw new Error("Нужен slug демо");
  const title = trimText(input.title, 120) || demoSlug;

  const existing = await getBoardByDemoSlug(demoSlug);
  if (existing) {
    if (existing.title !== title) {
      ensureAppSchema();
      const stamp = nowIso();
      getDb()
        .prepare(`UPDATE boards SET title = ?, updated_at = ? WHERE id = ?`)
        .run(title, stamp, existing.id);
      existing.title = title;
      existing.updatedAt = stamp;
    }
    return { board: existing, created: false };
  }

  const board = await createBoard({ title, demoSlug });
  return { board, created: true };
}

export async function updateBoard(
  id: string,
  patch: { title?: string; clientName?: string },
): Promise<Board | null> {
  ensureAppSchema();
  const board = await getBoardById(id);
  if (!board) return null;

  if (patch.title !== undefined) {
    const title = trimText(patch.title, 120);
    if (!title) throw new Error("Нужно название доски");
    board.title = title;
  }
  if (patch.clientName !== undefined) {
    board.clientName = trimText(patch.clientName, 120);
  }
  board.updatedAt = nowIso();
  getDb()
    .prepare(
      `UPDATE boards SET title = ?, client_name = ?, updated_at = ? WHERE id = ?`,
    )
    .run(board.title, board.clientName, board.updatedAt, board.id);
  return board;
}

export async function deleteBoard(id: string): Promise<boolean> {
  ensureAppSchema();
  const result = getDb().prepare(`DELETE FROM boards WHERE id = ?`).run(id);
  return result.changes > 0;
}

export async function addCard(
  boardId: string,
  input: {
    title: string;
    body?: string;
    author: CardAuthor;
    status?: CardStatus;
  },
): Promise<BoardCard | null> {
  ensureAppSchema();
  const board = await getBoardById(boardId);
  if (!board) return null;

  const title = trimText(input.title, 160);
  if (!title) throw new Error("Нужен заголовок");

  const status =
    input.status && CARD_STATUSES.includes(input.status)
      ? input.status
      : input.author === "client"
        ? "wish"
        : "planned";

  const stamp = nowIso();
  const card: BoardCard = {
    id: randomUUID(),
    title,
    body: trimText(input.body, 2000),
    status,
    author: input.author,
    reply: "",
    createdAt: stamp,
    updatedAt: stamp,
  };

  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO board_cards (id, board_id, title, body, status, author, reply, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      card.id,
      boardId,
      card.title,
      card.body,
      card.status,
      card.author,
      card.reply,
      card.createdAt,
      card.updatedAt,
    );
    db.prepare(`UPDATE boards SET updated_at = ? WHERE id = ?`).run(
      stamp,
      boardId,
    );
  });
  tx();
  return card;
}

export async function updateCard(
  boardId: string,
  cardId: string,
  patch: {
    title?: string;
    body?: string;
    status?: CardStatus;
    reply?: string;
  },
): Promise<BoardCard | null> {
  ensureAppSchema();
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, board_id, title, body, status, author, reply, created_at, updated_at
       FROM board_cards WHERE id = ? AND board_id = ?`,
    )
    .get(cardId, boardId) as CardRow | undefined;
  if (!row) return null;

  const card = cardFromRow(row);
  if (patch.title !== undefined) {
    const title = trimText(patch.title, 160);
    if (!title) throw new Error("Нужен заголовок");
    card.title = title;
  }
  if (patch.body !== undefined) card.body = trimText(patch.body, 2000);
  if (patch.status !== undefined) {
    if (!CARD_STATUSES.includes(patch.status)) {
      throw new Error("Некорректный статус");
    }
    card.status = patch.status;
  }
  if (patch.reply !== undefined) card.reply = trimText(patch.reply, 2000);

  const stamp = nowIso();
  card.updatedAt = stamp;

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE board_cards
       SET title = ?, body = ?, status = ?, reply = ?, updated_at = ?
       WHERE id = ? AND board_id = ?`,
    ).run(
      card.title,
      card.body,
      card.status,
      card.reply,
      card.updatedAt,
      cardId,
      boardId,
    );
    db.prepare(`UPDATE boards SET updated_at = ? WHERE id = ?`).run(
      stamp,
      boardId,
    );
  });
  tx();
  return card;
}

export async function deleteCard(
  boardId: string,
  cardId: string,
): Promise<boolean> {
  ensureAppSchema();
  const db = getDb();
  const tx = db.transaction(() => {
    const result = db
      .prepare(`DELETE FROM board_cards WHERE id = ? AND board_id = ?`)
      .run(cardId, boardId);
    if (result.changes === 0) return false;
    db.prepare(`UPDATE boards SET updated_at = ? WHERE id = ?`).run(
      nowIso(),
      boardId,
    );
    return true;
  });
  return tx();
}
