import { createHmac, randomUUID } from "crypto";
import { ensureAppSchema, getDb } from "@/lib/db";

function outreachPublicBaseUrl(): string {
  const raw =
    process.env.OUTREACH_SITE_URL?.trim() ||
    "https://revenshare.ru";
  return raw.replace(/\/$/, "");
}

export type OutreachUnsubRecord = {
  id: string;
  email: string;
  companyName?: string;
  unsubscribedAt: string;
};

function getSecret(): string {
  return (
    process.env.OUTREACH_UNSUBSCRIBE_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "outreach-unsub-dev-secret"
  );
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

type UnsubRow = {
  id: string;
  email: string;
  company_name: string | null;
  unsubscribed_at: string;
};

function rowToRecord(row: UnsubRow): OutreachUnsubRecord {
  return {
    id: row.id,
    email: row.email,
    companyName: row.company_name || undefined,
    unsubscribedAt: row.unsubscribed_at,
  };
}

export async function readUnsubRecords(): Promise<OutreachUnsubRecord[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, email, company_name, unsubscribed_at
       FROM outreach_unsubscribed
       ORDER BY unsubscribed_at DESC`,
    )
    .all() as UnsubRow[];
  return rows.map(rowToRecord);
}

export async function isUnsubscribed(email: string): Promise<boolean> {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  ensureAppSchema();
  const row = getDb()
    .prepare(`SELECT 1 AS ok FROM outreach_unsubscribed WHERE email = ?`)
    .get(normalized) as { ok: number } | undefined;
  return Boolean(row);
}

export function createUnsubscribeToken(
  email: string,
  companyName?: string,
): string {
  const payload = {
    email: normalizeEmail(email),
    companyName: companyName?.trim() || undefined,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyUnsubscribeToken(
  token: string,
): { email: string; companyName?: string } | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as { email?: string; companyName?: string };
    if (!parsed.email) return null;
    return {
      email: normalizeEmail(parsed.email),
      companyName: parsed.companyName,
    };
  } catch {
    return null;
  }
}

export function buildUnsubscribeUrl(
  email: string,
  companyName?: string,
): string {
  const token = createUnsubscribeToken(email, companyName);
  return `${outreachPublicBaseUrl()}/outreach/unsubscribe?token=${encodeURIComponent(token)}`;
}

export async function addUnsubscribe(
  email: string,
  companyName?: string,
): Promise<OutreachUnsubRecord> {
  ensureAppSchema();
  const normalized = normalizeEmail(email);
  const existing = getDb()
    .prepare(
      `SELECT id, email, company_name, unsubscribed_at
       FROM outreach_unsubscribed WHERE email = ?`,
    )
    .get(normalized) as UnsubRow | undefined;
  if (existing) return rowToRecord(existing);

  const record: OutreachUnsubRecord = {
    id: randomUUID(),
    email: normalized,
    companyName: companyName?.trim() || undefined,
    unsubscribedAt: new Date().toISOString(),
  };
  getDb()
    .prepare(
      `INSERT INTO outreach_unsubscribed (id, email, company_name, unsubscribed_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(
      record.id,
      record.email,
      record.companyName || null,
      record.unsubscribedAt,
    );

  getDb()
    .prepare(
      `DELETE FROM outreach_unsubscribed WHERE id NOT IN (
         SELECT id FROM (
           SELECT id FROM outreach_unsubscribed
           ORDER BY unsubscribed_at DESC LIMIT 5000
         )
       )`,
    )
    .run();

  return record;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}
