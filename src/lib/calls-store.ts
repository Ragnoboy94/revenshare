import { randomUUID } from "crypto";
import { ensureAppSchema, getDb } from "@/lib/db";

export type CallLeadStatus =
  | "new"
  | "in_progress"
  | "callback"
  | "interested"
  | "won"
  | "lost"
  | "dnc";

export type CallDisposition =
  | "no_answer"
  | "busy"
  | "voicemail"
  | "wrong_number"
  | "gatekeeper"
  | "callback"
  | "interested"
  | "not_interested"
  | "meeting"
  | "dnc";

export const CALL_LEAD_STATUSES: CallLeadStatus[] = [
  "new",
  "in_progress",
  "callback",
  "interested",
  "won",
  "lost",
  "dnc",
];

export const CALL_DISPOSITIONS: CallDisposition[] = [
  "no_answer",
  "busy",
  "voicemail",
  "wrong_number",
  "gatekeeper",
  "callback",
  "interested",
  "not_interested",
  "meeting",
  "dnc",
];

export type CallLead = {
  id: string;
  ogrn: string;
  outreachContactId?: string;
  inn?: string;
  name: string;
  shortName?: string;
  phone: string;
  phones: string[];
  okvedCode?: string;
  okvedName?: string;
  registeredAt?: string;
  checkoUrl: string;
  status: CallLeadStatus;
  nextCallAt?: string;
  attemptsCount: number;
  lastAttemptAt?: string;
  lastDisposition?: CallDisposition;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type CallAttempt = {
  id: string;
  callLeadId: string;
  calledAt: string;
  phoneUsed?: string;
  disposition: CallDisposition;
  note: string;
  callbackAt?: string;
};

export type CallLeadFilter =
  | "due"
  | "all"
  | CallLeadStatus;

export type CallStats = {
  due: number;
  attemptsToday: number;
  conversationsToday: number;
  callback: number;
  interested: number;
  total: number;
};

type LeadRow = {
  id: string;
  ogrn: string;
  outreach_contact_id: string | null;
  inn: string | null;
  name: string;
  short_name: string | null;
  phone: string;
  phones_json: string;
  okved_code: string | null;
  okved_name: string | null;
  registered_at: string | null;
  checko_url: string;
  status: string;
  next_call_at: string | null;
  attempts_count: number;
  last_attempt_at: string | null;
  last_disposition: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

type AttemptRow = {
  id: string;
  call_lead_id: string;
  called_at: string;
  phone_used: string | null;
  disposition: string;
  note: string;
  callback_at: string | null;
};

function nowIso(): string {
  return new Date().toISOString();
}

function parsePhones(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((p) => String(p).trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function asStatus(value: string): CallLeadStatus {
  return CALL_LEAD_STATUSES.includes(value as CallLeadStatus)
    ? (value as CallLeadStatus)
    : "new";
}

function asDisposition(value: string | null): CallDisposition | undefined {
  if (!value) return undefined;
  return CALL_DISPOSITIONS.includes(value as CallDisposition)
    ? (value as CallDisposition)
    : undefined;
}

function rowToLead(row: LeadRow): CallLead {
  const phones = parsePhones(row.phones_json);
  return {
    id: row.id,
    ogrn: row.ogrn,
    outreachContactId: row.outreach_contact_id || undefined,
    inn: row.inn || undefined,
    name: row.name,
    shortName: row.short_name || undefined,
    phone: row.phone,
    phones: phones.length ? phones : row.phone ? [row.phone] : [],
    okvedCode: row.okved_code || undefined,
    okvedName: row.okved_name || undefined,
    registeredAt: row.registered_at || undefined,
    checkoUrl: row.checko_url || "",
    status: asStatus(row.status),
    nextCallAt: row.next_call_at || undefined,
    attemptsCount: Number(row.attempts_count) || 0,
    lastAttemptAt: row.last_attempt_at || undefined,
    lastDisposition: asDisposition(row.last_disposition),
    notes: row.notes || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToAttempt(row: AttemptRow): CallAttempt {
  return {
    id: row.id,
    callLeadId: row.call_lead_id,
    calledAt: row.called_at,
    phoneUsed: row.phone_used || undefined,
    disposition: asDisposition(row.disposition) ?? "no_answer",
    note: row.note || "",
    callbackAt: row.callback_at || undefined,
  };
}

function startOfTodayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function dispositionEffects(
  disposition: CallDisposition,
  callbackAt?: string,
): {
  status: CallLeadStatus;
  nextCallAt: string | null;
} {
  switch (disposition) {
    case "callback":
      return {
        status: "callback",
        nextCallAt: callbackAt?.trim() || addDaysIso(1),
      };
    case "interested":
    case "meeting":
      return { status: "interested", nextCallAt: null };
    case "not_interested":
    case "wrong_number":
      return { status: "lost", nextCallAt: null };
    case "dnc":
      return { status: "dnc", nextCallAt: null };
    case "voicemail":
      return { status: "in_progress", nextCallAt: addDaysIso(2) };
    case "no_answer":
    case "busy":
    case "gatekeeper":
    default:
      return { status: "in_progress", nextCallAt: addDaysIso(1) };
  }
}

const CONVERSATION_DISPOSITIONS = new Set<CallDisposition>([
  "callback",
  "interested",
  "not_interested",
  "meeting",
  "gatekeeper",
]);

export type UpsertCallLeadInput = {
  ogrn: string;
  outreachContactId?: string;
  inn?: string;
  name: string;
  shortName?: string;
  phone: string;
  phones?: string[];
  okvedCode?: string;
  okvedName?: string;
  registeredAt?: string;
  checkoUrl?: string;
};

/** Pull phones already sitting on outreach contacts into call_leads (backfill). */
export function syncCallLeadsFromOutreach(): { synced: number; totalWithPhone: number } {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, ogrn, inn, name, short_name, url, phone, phones_json,
              okved_code, okved_name, registered_at
       FROM outreach_contacts
       WHERE phone IS NOT NULL AND trim(phone) != ''`,
    )
    .all() as Array<{
    id: string;
    ogrn: string;
    inn: string | null;
    name: string;
    short_name: string | null;
    url: string;
    phone: string;
    phones_json: string | null;
    okved_code: string | null;
    okved_name: string | null;
    registered_at: string | null;
  }>;

  let synced = 0;
  for (const row of rows) {
    const phones = parsePhones(row.phones_json);
    const lead = upsertCallLeadFromEnrich({
      ogrn: row.ogrn,
      outreachContactId: row.id,
      inn: row.inn || undefined,
      name: row.name,
      shortName: row.short_name || undefined,
      phone: row.phone,
      phones: phones.length ? phones : [row.phone],
      okvedCode: row.okved_code || undefined,
      okvedName: row.okved_name || undefined,
      registeredAt: row.registered_at || undefined,
      checkoUrl: row.url,
    });
    if (lead) synced += 1;
  }
  return { synced, totalWithPhone: rows.length };
}

/** Upsert from Checko enrich. Never overwrites status / notes / next_call_at if already working. */
export function upsertCallLeadFromEnrich(input: UpsertCallLeadInput): CallLead | null {
  ensureAppSchema();
  const phone = (input.phone || "").trim();
  const phones = (input.phones ?? [])
    .map((p) => p.trim())
    .filter(Boolean);
  const primary = phone || phones[0] || "";
  if (!primary || !input.ogrn.trim()) return null;

  const list = phones.length ? phones : [primary];
  const db = getDb();
  const now = nowIso();
  const ogrn = input.ogrn.trim();
  const existing = db
    .prepare(`SELECT * FROM call_leads WHERE ogrn = ?`)
    .get(ogrn) as LeadRow | undefined;

  if (existing) {
    db.prepare(
      `UPDATE call_leads SET
         outreach_contact_id = COALESCE(NULLIF(?, ''), outreach_contact_id),
         inn = COALESCE(NULLIF(?, ''), inn),
         name = COALESCE(NULLIF(?, ''), name),
         short_name = COALESCE(NULLIF(?, ''), short_name),
         phone = ?,
         phones_json = ?,
         okved_code = COALESCE(NULLIF(?, ''), okved_code),
         okved_name = COALESCE(NULLIF(?, ''), okved_name),
         registered_at = COALESCE(NULLIF(?, ''), registered_at),
         checko_url = COALESCE(NULLIF(?, ''), checko_url),
         updated_at = ?
       WHERE id = ?`,
    ).run(
      input.outreachContactId || "",
      input.inn || "",
      input.name || "",
      input.shortName || "",
      primary,
      JSON.stringify(list),
      input.okvedCode || "",
      input.okvedName || "",
      input.registeredAt || "",
      input.checkoUrl || "",
      now,
      existing.id,
    );
    const row = db
      .prepare(`SELECT * FROM call_leads WHERE id = ?`)
      .get(existing.id) as LeadRow;
    return rowToLead(row);
  }

  const id = randomUUID();
  db.prepare(
    `INSERT INTO call_leads (
       id, ogrn, outreach_contact_id, inn, name, short_name, phone, phones_json,
       okved_code, okved_name, registered_at, checko_url, status,
       next_call_at, attempts_count, last_attempt_at, last_disposition,
       notes, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', NULL, 0, NULL, NULL, '', ?, ?)`,
  ).run(
    id,
    ogrn,
    input.outreachContactId || null,
    input.inn || null,
    input.name || ogrn,
    input.shortName || null,
    primary,
    JSON.stringify(list),
    input.okvedCode || null,
    input.okvedName || null,
    input.registeredAt || null,
    input.checkoUrl || "",
    now,
    now,
  );
  const row = db
    .prepare(`SELECT * FROM call_leads WHERE id = ?`)
    .get(id) as LeadRow;
  return rowToLead(row);
}

export async function listCallLeads(options?: {
  filter?: CallLeadFilter;
  query?: string;
  limit?: number;
  offset?: number;
}): Promise<{ items: CallLead[]; total: number }> {
  ensureAppSchema();
  const filter = options?.filter ?? "due";
  const q = (options?.query ?? "").trim().toLowerCase();
  const limit = Math.max(1, Math.min(options?.limit ?? 50, 200));
  const offset = Math.max(0, options?.offset ?? 0);
  const now = nowIso();

  const where: string[] = [];
  const params: unknown[] = [];

  if (filter === "due") {
    where.push(
      `status IN ('new', 'in_progress', 'callback')
       AND (next_call_at IS NULL OR next_call_at <= ?)`,
    );
    params.push(now);
  } else if (filter !== "all") {
    where.push(`status = ?`);
    params.push(filter);
  }

  if (q) {
    const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    where.push(
      `(js_lower(name) LIKE ? ESCAPE '\\'
        OR js_lower(COALESCE(short_name, '')) LIKE ? ESCAPE '\\'
        OR js_lower(COALESCE(inn, '')) LIKE ? ESCAPE '\\'
        OR js_lower(ogrn) LIKE ? ESCAPE '\\'
        OR js_lower(phone) LIKE ? ESCAPE '\\'
        OR js_lower(phones_json) LIKE ? ESCAPE '\\')`,
    );
    params.push(like, like, like, like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orderSql =
    filter === "due"
      ? `ORDER BY
           CASE status WHEN 'callback' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
           CASE WHEN next_call_at IS NULL THEN 1 ELSE 0 END,
           next_call_at ASC,
           COALESCE(registered_at, created_at) DESC`
      : `ORDER BY updated_at DESC`;

  const db = getDb();
  const total = (
    db
      .prepare(`SELECT COUNT(*) AS n FROM call_leads ${whereSql}`)
      .get(...params) as { n: number }
  ).n;
  const rows = db
    .prepare(
      `SELECT * FROM call_leads ${whereSql} ${orderSql} LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset) as LeadRow[];

  return { items: rows.map(rowToLead), total };
}

export async function getCallLead(id: string): Promise<CallLead | null> {
  ensureAppSchema();
  const row = getDb()
    .prepare(`SELECT * FROM call_leads WHERE id = ?`)
    .get(id) as LeadRow | undefined;
  return row ? rowToLead(row) : null;
}

export async function listCallAttempts(callLeadId: string): Promise<CallAttempt[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT * FROM call_attempts WHERE call_lead_id = ? ORDER BY called_at DESC`,
    )
    .all(callLeadId) as AttemptRow[];
  return rows.map(rowToAttempt);
}

export async function logCallAttempt(input: {
  callLeadId: string;
  disposition: CallDisposition;
  note?: string;
  phoneUsed?: string;
  callbackAt?: string;
}): Promise<{ lead: CallLead; attempt: CallAttempt } | null> {
  ensureAppSchema();
  if (!CALL_DISPOSITIONS.includes(input.disposition)) return null;

  const db = getDb();
  const leadRow = db
    .prepare(`SELECT * FROM call_leads WHERE id = ?`)
    .get(input.callLeadId) as LeadRow | undefined;
  if (!leadRow) return null;

  const calledAt = nowIso();
  const attemptId = randomUUID();
  const note = (input.note ?? "").trim();
  const phoneUsed = (input.phoneUsed ?? leadRow.phone).trim() || leadRow.phone;
  const callbackAt =
    input.disposition === "callback"
      ? (input.callbackAt ?? "").trim() || addDaysIso(1)
      : null;

  const effects = dispositionEffects(
    input.disposition,
    callbackAt || undefined,
  );

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO call_attempts (
         id, call_lead_id, called_at, phone_used, disposition, note, callback_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      attemptId,
      input.callLeadId,
      calledAt,
      phoneUsed,
      input.disposition,
      note,
      callbackAt,
    );

    db.prepare(
      `UPDATE call_leads SET
         status = ?,
         next_call_at = ?,
         attempts_count = attempts_count + 1,
         last_attempt_at = ?,
         last_disposition = ?,
         updated_at = ?
       WHERE id = ?`,
    ).run(
      effects.status,
      effects.nextCallAt,
      calledAt,
      input.disposition,
      calledAt,
      input.callLeadId,
    );
  });
  tx();

  const lead = await getCallLead(input.callLeadId);
  const attemptRow = db
    .prepare(`SELECT * FROM call_attempts WHERE id = ?`)
    .get(attemptId) as AttemptRow;
  if (!lead) return null;
  return { lead, attempt: rowToAttempt(attemptRow) };
}

export async function deleteCallLead(id: string): Promise<boolean> {
  ensureAppSchema();
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare(`DELETE FROM call_attempts WHERE call_lead_id = ?`).run(id);
    return db.prepare(`DELETE FROM call_leads WHERE id = ?`).run(id);
  });
  const result = tx();
  return result.changes > 0;
}

export async function updateCallLead(input: {
  id: string;
  status?: CallLeadStatus;
  notes?: string;
  nextCallAt?: string | null;
}): Promise<CallLead | null> {
  ensureAppSchema();
  const existing = await getCallLead(input.id);
  if (!existing) return null;

  const status =
    input.status && CALL_LEAD_STATUSES.includes(input.status)
      ? input.status
      : existing.status;
  const notes =
    typeof input.notes === "string" ? input.notes : existing.notes;
  const nextCallAt =
    input.nextCallAt === undefined
      ? existing.nextCallAt ?? null
      : input.nextCallAt;

  getDb()
    .prepare(
      `UPDATE call_leads SET status = ?, notes = ?, next_call_at = ?, updated_at = ? WHERE id = ?`,
    )
    .run(status, notes, nextCallAt, nowIso(), input.id);

  return getCallLead(input.id);
}

export async function getCallStats(): Promise<CallStats> {
  ensureAppSchema();
  const db = getDb();
  const now = nowIso();
  const today = startOfTodayIso();

  const due = (
    db
      .prepare(
        `SELECT COUNT(*) AS n FROM call_leads
         WHERE status IN ('new', 'in_progress', 'callback')
           AND (next_call_at IS NULL OR next_call_at <= ?)`,
      )
      .get(now) as { n: number }
  ).n;

  const attemptsToday = (
    db
      .prepare(
        `SELECT COUNT(*) AS n FROM call_attempts WHERE called_at >= ?`,
      )
      .get(today) as { n: number }
  ).n;

  const conversationsToday = (
    db
      .prepare(
        `SELECT COUNT(*) AS n FROM call_attempts
         WHERE called_at >= ?
           AND disposition IN ('callback','interested','not_interested','meeting','gatekeeper')`,
      )
      .get(today) as { n: number }
  ).n;

  const callback = (
    db
      .prepare(`SELECT COUNT(*) AS n FROM call_leads WHERE status = 'callback'`)
      .get() as { n: number }
  ).n;

  const interested = (
    db
      .prepare(
        `SELECT COUNT(*) AS n FROM call_leads WHERE status = 'interested'`,
      )
      .get() as { n: number }
  ).n;

  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM call_leads`).get() as { n: number }
  ).n;

  return {
    due,
    attemptsToday,
    conversationsToday,
    callback,
    interested,
    total,
  };
}

export { CONVERSATION_DISPOSITIONS };
