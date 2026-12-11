/**
 * Local SQLite (data/app.db). Server-only — never import from Client Components.
 * All SQL uses bound parameters — never concatenate user input into queries.
 */
import { randomUUID } from "node:crypto";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "app.db");

type GlobalDb = typeof globalThis & {
  __revenshareDb?: Database.Database;
  __revenshareDbReady?: boolean;
};

function openDb(): Database.Database {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_FILE);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  // SQLite lower() is ASCII-only; JS handles Cyrillic for outreach search.
  db.function("js_lower", (value: unknown) =>
    value == null ? "" : String(value).toLowerCase(),
  );
  return db;
}

export function getDb(): Database.Database {
  const g = globalThis as GlobalDb;
  if (!g.__revenshareDb) {
    g.__revenshareDb = openDb();
  }
  return g.__revenshareDb;
}

export function dbFilePath(): string {
  return DB_FILE;
}

function migrateJsonOnce(
  jsonName: string,
  isEmpty: () => boolean,
  importFn: (parsed: unknown) => void,
): void {
  if (!isEmpty()) return;
  const jsonPath = path.join(DATA_DIR, jsonName);
  if (!fs.existsSync(jsonPath)) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  } catch {
    return;
  }
  try {
    importFn(parsed);
    fs.renameSync(jsonPath, `${jsonPath}.migrated`);
  } catch (err) {
    console.error(`[db] migrate ${jsonName} failed:`, err);
  }
}

export function kvGet(key: string): string | null {
  ensureAppSchema();
  const row = getDb()
    .prepare(`SELECT value_json FROM app_kv WHERE key = ?`)
    .get(key) as { value_json: string } | undefined;
  return row?.value_json ?? null;
}

export function kvSet(key: string, value: unknown): void {
  ensureAppSchema();
  getDb()
    .prepare(
      `INSERT INTO app_kv (key, value_json) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json`,
    )
    .run(key, JSON.stringify(value));
}

export function kvDelete(key: string): void {
  ensureAppSchema();
  getDb().prepare(`DELETE FROM app_kv WHERE key = ?`).run(key);
}

export function ensureAppSchema(): void {
  const g = globalThis as GlobalDb;
  if (g.__revenshareDbReady) return;

  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      niche TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL CHECK (status IN ('new', 'in_progress', 'done')),
      consent_at TEXT,
      consent_version TEXT,
      consent_ip TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);

    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      ip TEXT NOT NULL DEFAULT '',
      weak_streak INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON chat_sessions (updated_at DESC);

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      at TEXT NOT NULL,
      weak INTEGER,
      seq INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages (session_id, seq);

    CREATE TABLE IF NOT EXISTS boards (
      id TEXT PRIMARY KEY NOT NULL,
      token TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      demo_slug TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_boards_demo_slug ON boards (demo_slug);
    CREATE INDEX IF NOT EXISTS idx_boards_token ON boards (token);

    CREATE TABLE IF NOT EXISTS board_cards (
      id TEXT PRIMARY KEY NOT NULL,
      board_id TEXT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL,
      author TEXT NOT NULL,
      reply TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_board_cards_board ON board_cards (board_id);

    CREATE TABLE IF NOT EXISTS outreach_contacts (
      id TEXT PRIMARY KEY NOT NULL,
      ogrn TEXT NOT NULL UNIQUE,
      inn TEXT,
      name TEXT NOT NULL,
      short_name TEXT,
      url TEXT NOT NULL DEFAULT '',
      email TEXT,
      emails_json TEXT NOT NULL DEFAULT '[]',
      phone TEXT,
      phones_json TEXT NOT NULL DEFAULT '[]',
      okved_code TEXT,
      okved_name TEXT,
      status TEXT NOT NULL,
      registered_at TEXT,
      scanned_at TEXT NOT NULL,
      enriched_at TEXT,
      last_sent_at TEXT,
      last_error TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach_contacts (status);

    CREATE TABLE IF NOT EXISTS call_leads (
      id TEXT PRIMARY KEY NOT NULL,
      ogrn TEXT NOT NULL UNIQUE,
      outreach_contact_id TEXT,
      inn TEXT,
      name TEXT NOT NULL,
      short_name TEXT,
      phone TEXT NOT NULL,
      phones_json TEXT NOT NULL DEFAULT '[]',
      okved_code TEXT,
      okved_name TEXT,
      registered_at TEXT,
      checko_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      next_call_at TEXT,
      attempts_count INTEGER NOT NULL DEFAULT 0,
      last_attempt_at TEXT,
      last_disposition TEXT,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_call_leads_status ON call_leads (status);
    CREATE INDEX IF NOT EXISTS idx_call_leads_next ON call_leads (next_call_at);
    CREATE INDEX IF NOT EXISTS idx_call_leads_ogrn ON call_leads (ogrn);

    CREATE TABLE IF NOT EXISTS call_attempts (
      id TEXT PRIMARY KEY NOT NULL,
      call_lead_id TEXT NOT NULL REFERENCES call_leads(id) ON DELETE CASCADE,
      called_at TEXT NOT NULL,
      phone_used TEXT,
      disposition TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      callback_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_call_attempts_lead ON call_attempts (call_lead_id);
    CREATE INDEX IF NOT EXISTS idx_call_attempts_called ON call_attempts (called_at DESC);

    CREATE TABLE IF NOT EXISTS outreach_sends (
      id TEXT PRIMARY KEY NOT NULL,
      contact_id TEXT NOT NULL,
      to_addr TEXT NOT NULL,
      delivered_to TEXT,
      company_name TEXT,
      subject TEXT NOT NULL,
      sent_at TEXT NOT NULL,
      ok INTEGER NOT NULL,
      error TEXT,
      test_mode INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_outreach_sends_sent ON outreach_sends (sent_at DESC);

    CREATE TABLE IF NOT EXISTS outreach_unsubscribed (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL UNIQUE,
      company_name TEXT,
      unsubscribed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_kv (
      key TEXT PRIMARY KEY NOT NULL,
      value_json TEXT NOT NULL
    );
  `);

  ensureColumn(db, "leads", "consent_at", "TEXT");
  ensureColumn(db, "leads", "consent_version", "TEXT");
  ensureColumn(db, "leads", "consent_ip", "TEXT");
  ensureColumn(db, "outreach_contacts", "okved_code", "TEXT");
  ensureColumn(db, "outreach_contacts", "okved_name", "TEXT");
  ensureColumn(db, "outreach_contacts", "phones_json", "TEXT NOT NULL DEFAULT '[]'");

  importLegacyJson(db);
  g.__revenshareDbReady = true;
}

function ensureColumn(
  db: Database.Database,
  table: string,
  column: string,
  typeSql: string,
): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  if (cols.some((c) => c.name === column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${typeSql}`);
}

function importLegacyJson(db: Database.Database): void {
  migrateJsonOnce(
    "leads.json",
    () =>
      (db.prepare(`SELECT COUNT(*) AS n FROM leads`).get() as { n: number }).n ===
      0,
    (parsed) => {
      const leads = (parsed as { leads?: unknown }).leads;
      if (!Array.isArray(leads)) return;
      const insert = db.prepare(`
        INSERT OR IGNORE INTO leads (id, created_at, name, contact, niche, comment, status)
        VALUES (@id, @created_at, @name, @contact, @niche, @comment, @status)
      `);
      const tx = db.transaction((rows: unknown[]) => {
        for (const raw of rows) {
          if (!raw || typeof raw !== "object") continue;
          const item = raw as Record<string, unknown>;
          const status =
            item.status === "in_progress" || item.status === "done"
              ? item.status
              : "new";
          if (typeof item.name !== "string" || typeof item.contact !== "string") {
            continue;
          }
          insert.run({
            id: typeof item.id === "string" ? item.id : cryptoRandom(),
            created_at:
              typeof item.createdAt === "string"
                ? item.createdAt
                : new Date().toISOString(),
            name: item.name,
            contact: item.contact,
            niche: typeof item.niche === "string" ? item.niche : "",
            comment: typeof item.comment === "string" ? item.comment : "",
            status,
          });
        }
      });
      tx(leads);
    },
  );

  migrateJsonOnce(
    "chats.json",
    () =>
      (
        db.prepare(`SELECT COUNT(*) AS n FROM chat_sessions`).get() as {
          n: number;
        }
      ).n === 0,
    (parsed) => {
      const sessions = (parsed as { sessions?: unknown }).sessions;
      if (!Array.isArray(sessions)) return;
      const insertSession = db.prepare(`
        INSERT OR IGNORE INTO chat_sessions (id, created_at, updated_at, ip, weak_streak)
        VALUES (@id, @created_at, @updated_at, @ip, @weak_streak)
      `);
      const insertMsg = db.prepare(`
        INSERT INTO chat_messages (session_id, role, content, at, weak, seq)
        VALUES (@session_id, @role, @content, @at, @weak, @seq)
      `);
      const tx = db.transaction((rows: unknown[]) => {
        for (const raw of rows) {
          if (!raw || typeof raw !== "object") continue;
          const s = raw as Record<string, unknown>;
          if (typeof s.id !== "string") continue;
          insertSession.run({
            id: s.id,
            created_at:
              typeof s.createdAt === "string"
                ? s.createdAt
                : new Date().toISOString(),
            updated_at:
              typeof s.updatedAt === "string"
                ? s.updatedAt
                : new Date().toISOString(),
            ip: typeof s.ip === "string" ? s.ip : "",
            weak_streak: Number(s.weakStreak) || 0,
          });
          const messages = Array.isArray(s.messages) ? s.messages : [];
          messages.forEach((m, seq) => {
            if (!m || typeof m !== "object") return;
            const msg = m as Record<string, unknown>;
            if (msg.role !== "user" && msg.role !== "assistant") return;
            if (typeof msg.content !== "string") return;
            insertMsg.run({
              session_id: s.id,
              role: msg.role,
              content: msg.content,
              at:
                typeof msg.at === "string" ? msg.at : new Date().toISOString(),
              weak: msg.weak ? 1 : null,
              seq,
            });
          });
        }
      });
      tx(sessions);
    },
  );

  migrateJsonOnce(
    "boards.json",
    () =>
      (db.prepare(`SELECT COUNT(*) AS n FROM boards`).get() as { n: number })
        .n === 0,
    (parsed) => {
      const boards = (parsed as { boards?: unknown }).boards;
      if (!Array.isArray(boards)) return;
      const insertBoard = db.prepare(`
        INSERT OR IGNORE INTO boards (id, token, title, client_name, demo_slug, created_at, updated_at)
        VALUES (@id, @token, @title, @client_name, @demo_slug, @created_at, @updated_at)
      `);
      const insertCard = db.prepare(`
        INSERT OR IGNORE INTO board_cards (id, board_id, title, body, status, author, reply, created_at, updated_at)
        VALUES (@id, @board_id, @title, @body, @status, @author, @reply, @created_at, @updated_at)
      `);
      const tx = db.transaction((rows: unknown[]) => {
        for (const raw of rows) {
          if (!raw || typeof raw !== "object") continue;
          const b = raw as Record<string, unknown>;
          if (typeof b.id !== "string" || typeof b.token !== "string") continue;
          insertBoard.run({
            id: b.id,
            token: b.token,
            title: typeof b.title === "string" ? b.title : "Доска",
            client_name: typeof b.clientName === "string" ? b.clientName : "",
            demo_slug: typeof b.demoSlug === "string" ? b.demoSlug : "",
            created_at:
              typeof b.createdAt === "string"
                ? b.createdAt
                : new Date().toISOString(),
            updated_at:
              typeof b.updatedAt === "string"
                ? b.updatedAt
                : new Date().toISOString(),
          });
          const cards = Array.isArray(b.cards) ? b.cards : [];
          for (const cRaw of cards) {
            if (!cRaw || typeof cRaw !== "object") continue;
            const c = cRaw as Record<string, unknown>;
            if (typeof c.id !== "string" || typeof c.title !== "string") continue;
            insertCard.run({
              id: c.id,
              board_id: b.id,
              title: c.title,
              body: typeof c.body === "string" ? c.body : "",
              status: typeof c.status === "string" ? c.status : "wish",
              author: c.author === "admin" ? "admin" : "client",
              reply: typeof c.reply === "string" ? c.reply : "",
              created_at:
                typeof c.createdAt === "string"
                  ? c.createdAt
                  : new Date().toISOString(),
              updated_at:
                typeof c.updatedAt === "string"
                  ? c.updatedAt
                  : new Date().toISOString(),
            });
          }
        }
      });
      tx(boards);
    },
  );

  migrateJsonOnce(
    "outreach.json",
    () =>
      (
        db.prepare(`SELECT COUNT(*) AS n FROM outreach_contacts`).get() as {
          n: number;
        }
      ).n === 0,
    (parsed) => {
      const store = parsed as {
        contacts?: unknown[];
        sends?: unknown[];
        lastScanAt?: string;
        lastEnrichAt?: string;
        lastScanMeta?: unknown;
      };
      if (!Array.isArray(store.contacts)) return;
      const insertC = db.prepare(`
        INSERT OR IGNORE INTO outreach_contacts (
          id, ogrn, inn, name, short_name, url, email, emails_json, phone,
          status, registered_at, scanned_at, enriched_at, last_sent_at, last_error
        ) VALUES (
          @id, @ogrn, @inn, @name, @short_name, @url, @email, @emails_json, @phone,
          @status, @registered_at, @scanned_at, @enriched_at, @last_sent_at, @last_error
        )
      `);
      const insertS = db.prepare(`
        INSERT OR IGNORE INTO outreach_sends (
          id, contact_id, to_addr, delivered_to, company_name, subject, sent_at, ok, error, test_mode
        ) VALUES (
          @id, @contact_id, @to_addr, @delivered_to, @company_name, @subject, @sent_at, @ok, @error, @test_mode
        )
      `);
      const tx = db.transaction(() => {
        for (const raw of store.contacts!) {
          if (!raw || typeof raw !== "object") continue;
          const c = raw as Record<string, unknown>;
          if (typeof c.id !== "string" || typeof c.ogrn !== "string") continue;
          const emails = Array.isArray(c.emails)
            ? c.emails.filter((e) => typeof e === "string")
            : [];
          insertC.run({
            id: c.id,
            ogrn: c.ogrn,
            inn: typeof c.inn === "string" ? c.inn : null,
            name: typeof c.name === "string" ? c.name : c.ogrn,
            short_name: typeof c.shortName === "string" ? c.shortName : null,
            url: typeof c.url === "string" ? c.url : "",
            email: typeof c.email === "string" ? c.email : null,
            emails_json: JSON.stringify(emails),
            phone: typeof c.phone === "string" ? c.phone : null,
            status: typeof c.status === "string" ? c.status : "pending_enrich",
            registered_at:
              typeof c.registeredAt === "string" ? c.registeredAt : null,
            scanned_at:
              typeof c.scannedAt === "string"
                ? c.scannedAt
                : new Date().toISOString(),
            enriched_at:
              typeof c.enrichedAt === "string" ? c.enrichedAt : null,
            last_sent_at:
              typeof c.lastSentAt === "string" ? c.lastSentAt : null,
            last_error: typeof c.lastError === "string" ? c.lastError : null,
          });
        }
        if (Array.isArray(store.sends)) {
          for (const raw of store.sends) {
            if (!raw || typeof raw !== "object") continue;
            const s = raw as Record<string, unknown>;
            if (typeof s.id !== "string" || typeof s.contactId !== "string") {
              continue;
            }
            insertS.run({
              id: s.id,
              contact_id: s.contactId,
              to_addr: typeof s.to === "string" ? s.to : "",
              delivered_to:
                typeof s.deliveredTo === "string" ? s.deliveredTo : null,
              company_name:
                typeof s.companyName === "string" ? s.companyName : null,
              subject: typeof s.subject === "string" ? s.subject : "",
              sent_at:
                typeof s.sentAt === "string"
                  ? s.sentAt
                  : new Date().toISOString(),
              ok: s.ok ? 1 : 0,
              error: typeof s.error === "string" ? s.error : null,
              test_mode: s.testMode ? 1 : 0,
            });
          }
        }
        if (store.lastScanAt || store.lastEnrichAt || store.lastScanMeta) {
          db.prepare(
            `INSERT OR REPLACE INTO app_kv (key, value_json) VALUES (?, ?)`,
          ).run(
            "outreach_meta",
            JSON.stringify({
              lastScanAt: store.lastScanAt,
              lastEnrichAt: store.lastEnrichAt,
              lastScanMeta: store.lastScanMeta,
            }),
          );
        }
      });
      tx();
    },
  );

  migrateJsonOnce(
    "outreach-unsubscribed.json",
    () =>
      (
        db.prepare(`SELECT COUNT(*) AS n FROM outreach_unsubscribed`).get() as {
          n: number;
        }
      ).n === 0,
    (parsed) => {
      if (!Array.isArray(parsed)) return;
      const insert = db.prepare(`
        INSERT OR IGNORE INTO outreach_unsubscribed (id, email, company_name, unsubscribed_at)
        VALUES (@id, @email, @company_name, @unsubscribed_at)
      `);
      const tx = db.transaction((rows: unknown[]) => {
        for (const raw of rows) {
          if (!raw || typeof raw !== "object") continue;
          const r = raw as Record<string, unknown>;
          if (typeof r.email !== "string") continue;
          insert.run({
            id: typeof r.id === "string" ? r.id : cryptoRandom(),
            email: r.email.trim().toLowerCase(),
            company_name:
              typeof r.companyName === "string" ? r.companyName : null,
            unsubscribed_at:
              typeof r.unsubscribedAt === "string"
                ? r.unsubscribedAt
                : new Date().toISOString(),
          });
        }
      });
      tx(parsed);
    },
  );

  migrateJsonOnce(
    "outreach-config.json",
    () => !db.prepare(`SELECT 1 FROM app_kv WHERE key = ?`).get("outreach_config"),
    (parsed) => {
      db.prepare(
        `INSERT OR REPLACE INTO app_kv (key, value_json) VALUES (?, ?)`,
      ).run("outreach_config", JSON.stringify(parsed));
    },
  );

  migrateJsonOnce(
    "outreach-schedule.json",
    () =>
      !db.prepare(`SELECT 1 FROM app_kv WHERE key = ?`).get("outreach_schedule"),
    (parsed) => {
      db.prepare(
        `INSERT OR REPLACE INTO app_kv (key, value_json) VALUES (?, ?)`,
      ).run("outreach_schedule", JSON.stringify(parsed));
    },
  );

  migrateJsonOnce(
    "checko-access-block.json",
    () => !db.prepare(`SELECT 1 FROM app_kv WHERE key = ?`).get("checko_block"),
    (parsed) => {
      db.prepare(
        `INSERT OR REPLACE INTO app_kv (key, value_json) VALUES (?, ?)`,
      ).run("checko_block", JSON.stringify(parsed));
    },
  );

  migrateJsonOnce(
    "demo-runtime.json",
    () => !db.prepare(`SELECT 1 FROM app_kv WHERE key = ?`).get("demo_runtime"),
    (parsed) => {
      db.prepare(
        `INSERT OR REPLACE INTO app_kv (key, value_json) VALUES (?, ?)`,
      ).run("demo_runtime", JSON.stringify(parsed));
    },
  );
}

function cryptoRandom(): string {
  return randomUUID();
}
