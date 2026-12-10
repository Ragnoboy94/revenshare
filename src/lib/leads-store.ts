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
  };
}

export async function addLead(input: {
  name: string;
  contact: string;
  niche: string;
  comment: string;
}): Promise<Lead> {
  ensureAppSchema();
  const lead: Lead = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    name: input.name,
    contact: input.contact,
    niche: input.niche,
    comment: input.comment,
    status: "new",
  };

  getDb()
    .prepare(
      `INSERT INTO leads (id, created_at, name, contact, niche, comment, status)
       VALUES (@id, @created_at, @name, @contact, @niche, @comment, @status)`,
    )
    .run({
      id: lead.id,
      created_at: lead.createdAt,
      name: lead.name,
      contact: lead.contact,
      niche: lead.niche,
      comment: lead.comment,
      status: lead.status,
    });

  return lead;
}

export async function listLeads(): Promise<Lead[]> {
  ensureAppSchema();
  const rows = getDb()
    .prepare(
      `SELECT id, created_at, name, contact, niche, comment, status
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
      `SELECT id, created_at, name, contact, niche, comment, status
       FROM leads WHERE id = ?`,
    )
    .get(id) as LeadRow | undefined;
  return row ? rowToLead(row) : null;
}
