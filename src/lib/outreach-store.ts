import { randomUUID } from "crypto";
import { upsertCallLeadFromEnrich } from "@/lib/calls-store";
import { ensureAppSchema, getDb, kvGet, kvSet } from "@/lib/db";

export { contactEmailList } from "@/lib/outreach-emails";

export type OutreachContactStatus =
  | "pending_enrich"
  | "has_email"
  | "no_email"
  | "sent"
  | "failed"
  | "skipped";

export type OutreachContact = {
  id: string;
  ogrn: string;
  inn?: string;
  name: string;
  shortName?: string;
  url: string;
  email?: string;
  emails: string[];
  phone?: string;
  phones: string[];
  okvedCode?: string;
  okvedName?: string;
  status: OutreachContactStatus;
  registeredAt?: string;
  scannedAt: string;
  enrichedAt?: string;
  lastSentAt?: string;
  lastError?: string;
};

export type OutreachSendLog = {
  id: string;
  contactId: string;
  to: string;
  deliveredTo?: string;
  companyName?: string;
  subject: string;
  sentAt: string;
  ok: boolean;
  error?: string;
  testMode: boolean;
};

export type OutreachContactFilter =
  | "all"
  | "email"
  | "no_email"
  | "pending"
  | "sent"
  | "failed";

export type OutreachScanCursor = {
  from: string;
  to: string;
  nextPage: number;
  hasMore: boolean;
};

type OutreachMeta = {
  lastScanAt?: string;
  lastEnrichAt?: string;
  lastScanMeta?: {
    from?: string;
    to?: string;
    found?: number;
    added?: number;
    skipped?: number;
    startPage?: number;
    nextPage?: number;
    hasMore?: boolean;
    error?: string;
  };
  scanCursor?: OutreachScanCursor;
};

type ContactRow = {
  id: string;
  ogrn: string;
  inn: string | null;
  name: string;
  short_name: string | null;
  url: string;
  email: string | null;
  emails_json: string;
  phone: string | null;
  phones_json: string | null;
  okved_code: string | null;
  okved_name: string | null;
  status: string;
  registered_at: string | null;
  scanned_at: string;
  enriched_at: string | null;
  last_sent_at: string | null;
  last_error: string | null;
};

type SendRow = {
  id: string;
  contact_id: string;
  to_addr: string;
  delivered_to: string | null;
  company_name: string | null;
  subject: string;
  sent_at: string;
  ok: number;
  error: string | null;
  test_mode: number;
};

function nowIso(): string {
  return new Date().toISOString();
}

function parseEmails(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((e): e is string => typeof e === "string")
      : [];
  } catch {
    return [];
  }
}

function parsePhones(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed
          .filter((e): e is string => typeof e === "string")
          .map((e) => e.trim())
          .filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function contactFromRow(row: ContactRow): OutreachContact {
  const emails = parseEmails(row.emails_json);
  const phones = parsePhones(row.phones_json);
  return {
    id: row.id,
    ogrn: row.ogrn,
    inn: row.inn || undefined,
    name: row.name,
    shortName: row.short_name || undefined,
    url: row.url,
    email: row.email || undefined,
    emails,
    phone: row.phone || undefined,
    phones: phones.length ? phones : row.phone ? [row.phone] : [],
    okvedCode: row.okved_code || undefined,
    okvedName: row.okved_name || undefined,
    status: row.status as OutreachContactStatus,
    registeredAt: row.registered_at || undefined,
    scannedAt: row.scanned_at,
    enrichedAt: row.enriched_at || undefined,
    lastSentAt: row.last_sent_at || undefined,
    lastError: row.last_error || undefined,
  };
}

function sendFromRow(row: SendRow): OutreachSendLog {
  return {
    id: row.id,
    contactId: row.contact_id,
    to: row.to_addr,
    deliveredTo: row.delivered_to || undefined,
    companyName: row.company_name || undefined,
    subject: row.subject,
    sentAt: row.sent_at,
    ok: Boolean(row.ok),
    error: row.error || undefined,
    testMode: Boolean(row.test_mode),
  };
}

function readMeta(): OutreachMeta {
  const raw = kvGet("outreach_meta");
  if (!raw) return {};
  try {
    return JSON.parse(raw) as OutreachMeta;
  } catch {
    return {};
  }
}

function writeMeta(meta: OutreachMeta): void {
  kvSet("outreach_meta", meta);
}

export async function listOutreachContacts(): Promise<OutreachContact[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT * FROM outreach_contacts ORDER BY scanned_at DESC`,
    )
    .all() as ContactRow[];
  return rows.map(contactFromRow);
}

const HAS_EMAIL_SQL = `(
  (email IS NOT NULL AND trim(email) != '')
  OR (
    emails_json IS NOT NULL
    AND emails_json != ''
    AND emails_json != '[]'
  )
)`;

const NO_EMAIL_SQL = `(
  status = 'no_email'
  OR NOT ${HAS_EMAIL_SQL}
)`;

function outreachFilterSql(
  filter: OutreachContactFilter,
): { clause: string; params: unknown[] } {
  switch (filter) {
    case "email":
      return { clause: HAS_EMAIL_SQL, params: [] };
    case "no_email":
      return { clause: NO_EMAIL_SQL, params: [] };
    case "pending":
      return { clause: `status = ?`, params: ["pending_enrich"] };
    case "sent":
      return { clause: `status = ?`, params: ["sent"] };
    case "failed":
      return { clause: `status = ?`, params: ["failed"] };
    case "all":
    default:
      return { clause: "1=1", params: [] };
  }
}

function escapeLike(q: string): string {
  return q.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

function outreachSearchSql(q: string): { clause: string; params: unknown[] } {
  if (!q) return { clause: "1=1", params: [] };
  const like = `%${escapeLike(q)}%`;
  return {
    clause: `(
      js_lower(name) LIKE ? ESCAPE '\\'
      OR js_lower(COALESCE(short_name, '')) LIKE ? ESCAPE '\\'
      OR js_lower(COALESCE(email, '')) LIKE ? ESCAPE '\\'
      OR js_lower(emails_json) LIKE ? ESCAPE '\\'
      OR js_lower(ogrn) LIKE ? ESCAPE '\\'
      OR js_lower(COALESCE(inn, '')) LIKE ? ESCAPE '\\'
    )`,
    params: [like, like, like, like, like, like],
  };
}

export async function queryOutreachContacts(options?: {
  q?: string;
  filter?: OutreachContactFilter;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: OutreachContact[];
  total: number;
  page: number;
  pageSize: number;
}> {
  ensureAppSchema();
  const q = options?.q?.trim().toLowerCase() || "";
  const filter = options?.filter || "all";
  const pageSize = Math.min(100, Math.max(1, options?.pageSize ?? 50));
  const page = Math.max(1, options?.page ?? 1);
  const offset = (page - 1) * pageSize;

  const filterPart = outreachFilterSql(filter);
  const searchPart = outreachSearchSql(q);
  const where = `WHERE (${filterPart.clause}) AND (${searchPart.clause})`;
  const params = [...filterPart.params, ...searchPart.params];

  const db = getDb();
  const total = (
    db
      .prepare(`SELECT COUNT(*) AS n FROM outreach_contacts ${where}`)
      .get(...params) as { n: number }
  ).n;

  const rows = db
    .prepare(
      `SELECT * FROM outreach_contacts
       ${where}
       ORDER BY scanned_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, offset) as ContactRow[];

  return {
    items: rows.map(contactFromRow),
    total: Number(total) || 0,
    page,
    pageSize,
  };
}

export function listAllOgrns(): string[] {
  ensureAppSchema();
  const rows = getDb()
    .prepare(`SELECT ogrn FROM outreach_contacts WHERE ogrn IS NOT NULL AND ogrn != ''`)
    .all() as Array<{ ogrn: string }>;
  return rows.map((r) => r.ogrn.trim()).filter(Boolean);
}

export function getScanCursor(): OutreachScanCursor | undefined {
  return readMeta().scanCursor;
}

export function setScanCursor(cursor: OutreachScanCursor | undefined): void {
  const meta = readMeta();
  if (!cursor) {
    const { scanCursor: _drop, ...rest } = meta;
    writeMeta(rest);
    return;
  }
  writeMeta({ ...meta, scanCursor: cursor });
}

export async function getOutreachMeta(): Promise<{
  lastScanAt?: string;
  lastEnrichAt?: string;
  lastScanMeta?: OutreachMeta["lastScanMeta"];
  scanCursor?: OutreachScanCursor;
  counts: {
    all: number;
    withEmail: number;
    pending: number;
    sent: number;
  };
}> {
  ensureAppSchema();
  const meta = readMeta();
  const counts = getDb()
    .prepare(
      `SELECT
         COUNT(*) AS all_n,
         SUM(CASE WHEN email IS NOT NULL AND email != '' THEN 1 ELSE 0 END) AS with_email,
         SUM(CASE WHEN status = 'pending_enrich' THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) AS sent
       FROM outreach_contacts`,
    )
    .get() as {
      all_n: number;
      with_email: number | null;
      pending: number | null;
      sent: number | null;
    };
  return {
    lastScanAt: meta.lastScanAt,
    lastEnrichAt: meta.lastEnrichAt,
    lastScanMeta: meta.lastScanMeta,
    scanCursor: meta.scanCursor,
    counts: {
      all: Number(counts.all_n) || 0,
      withEmail: Number(counts.with_email) || 0,
      pending: Number(counts.pending) || 0,
      sent: Number(counts.sent) || 0,
    },
  };
}

export async function upsertScanResults(
  rows: Array<{
    ogrn: string;
    inn?: string;
    name: string;
    shortName?: string;
    url: string;
    registeredAt?: string;
  }>,
  meta: {
    from?: string;
    to?: string;
    skipped?: number;
    startPage?: number;
    nextPage?: number;
    hasMore?: boolean;
  },
): Promise<{ added: number; total: number }> {
  ensureAppSchema();
  const db = getDb();
  const scannedAt = nowIso();
  let added = 0;

  const select = db.prepare(`SELECT id FROM outreach_contacts WHERE ogrn = ?`);
  const update = db.prepare(`
    UPDATE outreach_contacts
    SET name = COALESCE(NULLIF(?, ''), name),
        short_name = COALESCE(NULLIF(?, ''), short_name),
        url = COALESCE(NULLIF(?, ''), url),
        inn = COALESCE(NULLIF(?, ''), inn),
        registered_at = COALESCE(NULLIF(?, ''), registered_at)
    WHERE ogrn = ?
  `);
  const insert = db.prepare(`
    INSERT INTO outreach_contacts (
      id, ogrn, inn, name, short_name, url, email, emails_json, phone,
      status, registered_at, scanned_at, enriched_at, last_sent_at, last_error
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, '[]', NULL, 'pending_enrich', ?, ?, NULL, NULL, NULL)
  `);

  const tx = db.transaction(() => {
    for (const row of rows) {
      const ogrn = row.ogrn.trim();
      if (!ogrn) continue;
      const existing = select.get(ogrn) as { id: string } | undefined;
      if (existing) {
        update.run(
          row.name || "",
          row.shortName || "",
          row.url || "",
          row.inn || "",
          row.registeredAt || "",
          ogrn,
        );
        continue;
      }
      insert.run(
        randomUUID(),
        ogrn,
        row.inn || null,
        row.name || ogrn,
        row.shortName || null,
        row.url || "",
        row.registeredAt || null,
        scannedAt,
      );
      added += 1;
    }
  });
  tx();

  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM outreach_contacts`).get() as {
      n: number;
    }
  ).n;
  const prev = readMeta();
  const from = meta.from || "";
  const to = meta.to || "";
  writeMeta({
    ...prev,
    lastScanAt: scannedAt,
    lastScanMeta: {
      from,
      to,
      found: rows.length,
      added,
      skipped: meta.skipped,
      startPage: meta.startPage,
      nextPage: meta.nextPage,
      hasMore: meta.hasMore,
    },
    scanCursor:
      from && to
        ? {
            from,
            to,
            nextPage: Math.max(1, meta.nextPage ?? 1),
            hasMore: Boolean(meta.hasMore),
          }
        : prev.scanCursor,
  });
  return { added, total };
}

export async function applyEnrichResults(
  results: Array<{
    ogrn?: string;
    url?: string;
    email?: string;
    emails?: string[];
    phone?: string;
    phones?: string[];
    name?: string;
    shortName?: string;
    inn?: string;
    okvedCode?: string;
    okvedName?: string;
  }>,
): Promise<{ updated: number; withEmail: number; withPhone: number }> {
  ensureAppSchema();
  const db = getDb();
  let updated = 0;
  let withEmail = 0;
  let withPhone = 0;
  const enrichedAt = nowIso();
  const callUpserts: Array<{
    contactId: string;
    ogrn: string;
    inn?: string;
    name: string;
    shortName?: string;
    phone: string;
    phones: string[];
    okvedCode?: string;
    okvedName?: string;
    registeredAt?: string;
    checkoUrl: string;
  }> = [];

  const byOgrn = db.prepare(`SELECT * FROM outreach_contacts WHERE ogrn = ?`);
  const byUrl = db.prepare(
    `SELECT * FROM outreach_contacts WHERE url = ? OR instr(url, ?) > 0`,
  );
  const update = db.prepare(`
    UPDATE outreach_contacts
    SET emails_json = ?, email = ?,
        phone = COALESCE(?, phone),
        phones_json = CASE
          WHEN ? != '[]' THEN ?
          ELSE COALESCE(phones_json, '[]')
        END,
        name = COALESCE(NULLIF(?, ''), name),
        short_name = COALESCE(NULLIF(?, ''), short_name),
        inn = COALESCE(NULLIF(?, ''), inn),
        okved_code = COALESCE(NULLIF(?, ''), okved_code),
        okved_name = COALESCE(NULLIF(?, ''), okved_name),
        enriched_at = ?, status = ?, last_error = NULL
    WHERE id = ?
  `);

  const tx = db.transaction(() => {
    for (const result of results) {
      let row: ContactRow | undefined;
      if (result.ogrn) {
        row = byOgrn.get(result.ogrn) as ContactRow | undefined;
      }
      if (!row && result.url) {
        row = byUrl.get(result.url, result.url) as ContactRow | undefined;
      }
      if (!row) continue;

      const emails = (result.emails ?? [])
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      const email =
        (result.email ?? emails[0] ?? "").trim().toLowerCase() || null;
      const list = emails.length ? emails : email ? [email] : [];
      const phones = (result.phones ?? [])
        .map((p) => p.trim())
        .filter(Boolean);
      const phone =
        (result.phone ?? phones[0] ?? "").trim() || null;
      const phoneList = phones.length
        ? phones
        : phone
          ? [phone]
          : [];
      const phonesJson = JSON.stringify(phoneList);

      update.run(
        JSON.stringify(list),
        email,
        phone,
        phonesJson,
        phonesJson,
        result.name || "",
        result.shortName || "",
        result.inn || "",
        result.okvedCode || "",
        result.okvedName || "",
        enrichedAt,
        email ? "has_email" : "no_email",
        row.id,
      );
      updated += 1;
      if (email) withEmail += 1;
      if (phoneList.length) {
        withPhone += 1;
        callUpserts.push({
          contactId: row.id,
          ogrn: row.ogrn,
          inn: result.inn || row.inn || undefined,
          name: result.name || row.name,
          shortName: result.shortName || row.short_name || undefined,
          phone: phoneList[0]!,
          phones: phoneList,
          okvedCode: result.okvedCode || row.okved_code || undefined,
          okvedName: result.okvedName || row.okved_name || undefined,
          registeredAt: row.registered_at || undefined,
          checkoUrl: result.url || row.url || "",
        });
      }
    }
  });
  tx();

  for (const item of callUpserts) {
    upsertCallLeadFromEnrich({
      ogrn: item.ogrn,
      outreachContactId: item.contactId,
      inn: item.inn,
      name: item.name,
      shortName: item.shortName,
      phone: item.phone,
      phones: item.phones,
      okvedCode: item.okvedCode,
      okvedName: item.okvedName,
      registeredAt: item.registeredAt,
      checkoUrl: item.checkoUrl,
    });
  }

  writeMeta({ ...readMeta(), lastEnrichAt: enrichedAt });
  return { updated, withEmail, withPhone };
}

export async function listPendingEnrich(limit = 12): Promise<OutreachContact[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT * FROM outreach_contacts
       WHERE status = 'pending_enrich' AND url != ''
       ORDER BY scanned_at DESC
       LIMIT ?`,
    )
    .all(Math.max(1, Math.min(limit, 25))) as ContactRow[];
  return rows.map(contactFromRow);
}

export async function getContactsByIds(ids: string[]): Promise<OutreachContact[]> {
  ensureAppSchema();
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  const rows = getDb()
    .prepare(`SELECT * FROM outreach_contacts WHERE id IN (${placeholders})`)
    .all(...ids) as ContactRow[];
  return rows.map(contactFromRow);
}

export async function markContactsSent(
  contactIds: string[],
  payload: {
    to: string;
    deliveredTo?: string;
    companyName?: string;
    subject: string;
    ok: boolean;
    error?: string;
    testMode: boolean;
  },
): Promise<void> {
  ensureAppSchema();
  const db = getDb();
  const sentAt = nowIso();
  const update = db.prepare(`
    UPDATE outreach_contacts
    SET status = ?, last_sent_at = CASE WHEN ? = 1 THEN ? ELSE last_sent_at END,
        last_error = ?
    WHERE id = ?
  `);
  const insertSend = db.prepare(`
    INSERT INTO outreach_sends (
      id, contact_id, to_addr, delivered_to, company_name, subject, sent_at, ok, error, test_mode
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const getName = db.prepare(
    `SELECT name, short_name FROM outreach_contacts WHERE id = ?`,
  );

  const tx = db.transaction(() => {
    for (const id of contactIds) {
      const names = getName.get(id) as
        | { name: string; short_name: string | null }
        | undefined;
      if (!names) continue;
      update.run(
        payload.ok ? "sent" : "failed",
        payload.ok ? 1 : 0,
        sentAt,
        payload.ok ? null : payload.error || "send failed",
        id,
      );
      insertSend.run(
        randomUUID(),
        id,
        payload.to,
        payload.deliveredTo || null,
        payload.companyName || names.short_name || names.name,
        payload.subject,
        sentAt,
        payload.ok ? 1 : 0,
        payload.error || null,
        payload.testMode ? 1 : 0,
      );
    }
    db.prepare(
      `DELETE FROM outreach_sends WHERE id NOT IN (
         SELECT id FROM (
           SELECT id FROM outreach_sends ORDER BY sent_at DESC LIMIT 500
         )
       )`,
    ).run();
  });
  tx();
}

export async function listRecentSends(limit = 50): Promise<OutreachSendLog[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT * FROM outreach_sends ORDER BY sent_at DESC LIMIT ?`,
    )
    .all(Math.max(1, Math.min(limit, 200))) as SendRow[];
  return rows.map(sendFromRow);
}

export async function getContactById(
  id: string,
): Promise<OutreachContact | undefined> {
  ensureAppSchema();
  const row = getDb()
    .prepare(`SELECT * FROM outreach_contacts WHERE id = ?`)
    .get(id) as ContactRow | undefined;
  return row ? contactFromRow(row) : undefined;
}

/** Delete contacts (+ their send logs). Call leads with same ogrn are removed too. */
export async function deleteOutreachContacts(
  ids: string[],
): Promise<{ deleted: number }> {
  ensureAppSchema();
  const unique = Array.from(
    new Set(ids.map((id) => id.trim()).filter(Boolean)),
  );
  if (unique.length === 0) return { deleted: 0 };

  const db = getDb();
  const getOgrn = db.prepare(
    `SELECT ogrn FROM outreach_contacts WHERE id = ?`,
  );
  const delSends = db.prepare(
    `DELETE FROM outreach_sends WHERE contact_id = ?`,
  );
  const delContact = db.prepare(`DELETE FROM outreach_contacts WHERE id = ?`);
  const delCallAttempts = db.prepare(
    `DELETE FROM call_attempts WHERE call_lead_id IN (SELECT id FROM call_leads WHERE ogrn = ?)`,
  );
  const delCallLead = db.prepare(`DELETE FROM call_leads WHERE ogrn = ?`);

  let deleted = 0;
  const tx = db.transaction(() => {
    for (const id of unique) {
      const row = getOgrn.get(id) as { ogrn: string } | undefined;
      if (!row) continue;
      delSends.run(id);
      const r = delContact.run(id);
      if (r.changes > 0) {
        deleted += 1;
        delCallAttempts.run(row.ogrn);
        delCallLead.run(row.ogrn);
      }
    }
  });
  tx();
  return { deleted };
}
