import { randomUUID } from "crypto";
import { ensureAppSchema, getDb } from "@/lib/db";

export type LeadStatus = "new" | "in_progress" | "done";

export type Lead = {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  niche: string;
  comment: string;
  status: LeadStatus;
  consentAt?: string;
  consentVersion?: string;
  consentIp?: string;
};

const STATUSES = new Set<LeadStatus>(["new", "in_progress", "done"]);

type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  niche: string;
  comment: string;
  status: string;
  consent_at: string | null;
  consent_version: string | null;
  consent_ip: string | null;
};

function rowToLead(row: LeadRow): Lead {
  const status = STATUSES.has(row.status as LeadStatus)
    ? (row.status as LeadStatus)
    : "new";
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    contact: row.contact,
    niche: row.niche,
    comment: row.comment ?? "",
    status,
    consentAt: row.consent_at || undefined,
    consentVersion: row.consent_version || undefined,
    consentIp: row.consent_ip || undefined,
  };
}

export async function addLead(input: {
  name: string;
  contact: string;
  niche: string;
  comment: string;
  consentVersion: string;
  consentIp?: string;
}): Promise<Lead> {
  ensureAppSchema();
  const createdAt = new Date().toISOString();
  const lead: Lead = {
    id: randomUUID(),
    createdAt,
    name: input.name,
    contact: input.contact,
    niche: input.niche,
    comment: input.comment,
    status: "new",
    consentAt: createdAt,
    consentVersion: input.consentVersion,
    consentIp: input.consentIp,
  };

  getDb()
    .prepare(
      `INSERT INTO leads (
         id, created_at, name, contact, niche, comment, status,
         consent_at, consent_version, consent_ip
       ) VALUES (
         @id, @created_at, @name, @contact, @niche, @comment, @status,
         @consent_at, @consent_version, @consent_ip
       )`,
    )
    .run({
      id: lead.id,
      created_at: lead.createdAt,
      name: lead.name,
      contact: lead.contact,
      niche: lead.niche,
      comment: lead.comment,
      status: lead.status,
      consent_at: lead.consentAt ?? null,
      consent_version: lead.consentVersion ?? null,
      consent_ip: lead.consentIp ?? null,
    });

  return lead;
}

export async function listLeads(): Promise<Lead[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, created_at, name, contact, niche, comment, status,
              consent_at, consent_version, consent_ip
       FROM leads
       ORDER BY created_at DESC`,
    )
    .all() as LeadRow[];
  return rows.map(rowToLead);
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
): Promise<Lead | null> {
  ensureAppSchema();
  if (!STATUSES.has(status)) return null;

  const result = getDb()
    .prepare(`UPDATE leads SET status = ? WHERE id = ?`)
    .run(status, id);
  if (result.changes === 0) return null;

  const row = getDb()
    .prepare(
      `SELECT id, created_at, name, contact, niche, comment, status,
              consent_at, consent_version, consent_ip
       FROM leads WHERE id = ?`,
    )
    .get(id) as LeadRow | undefined;
  return row ? rowToLead(row) : null;
}

export async function deleteLead(id: string): Promise<boolean> {
  ensureAppSchema();
  const result = getDb().prepare(`DELETE FROM leads WHERE id = ?`).run(id);
  return result.changes > 0;
}
