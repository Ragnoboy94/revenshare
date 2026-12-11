import { NextResponse } from "next/server";
import { isAdminRequest, verifyAdminPath } from "@/lib/admin-auth";
import {
  CALL_DISPOSITIONS,
  CALL_LEAD_STATUSES,
  getCallLead,
  getCallStats,
  listCallAttempts,
  deleteCallLead,
  listCallLeads,
  logCallAttempt,
  syncCallLeadsFromOutreach,
  updateCallLead,
  type CallDisposition,
  type CallLeadFilter,
  type CallLeadStatus,
} from "@/lib/calls-store";

type Ctx = { params: Promise<{ slug: string }> };

async function guard(slug: string) {
  if (!verifyAdminPath(slug)) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  if (!(await isAdminRequest())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET(request: Request, context: Ctx) {
  const { slug } = await context.params;
  const denied = await guard(slug);
  if (denied) return denied;

  const url = new URL(request.url);
  const leadId = url.searchParams.get("id")?.trim() || "";
  if (leadId) {
    const lead = await getCallLead(leadId);
    if (!lead) {
      return NextResponse.json({ ok: false, error: "Не найдено" }, { status: 404 });
    }
    const attempts = await listCallAttempts(leadId);
    return NextResponse.json({ ok: true, lead, attempts });
  }

  const filterRaw = url.searchParams.get("filter")?.trim() || "due";
  const filter = (
    filterRaw === "due" ||
    filterRaw === "all" ||
    CALL_LEAD_STATUSES.includes(filterRaw as CallLeadStatus)
      ? filterRaw
      : "due"
  ) as CallLeadFilter;
  const query = url.searchParams.get("q")?.trim() || "";
  const limit = Number(url.searchParams.get("limit") || 50);
  const offset = Number(url.searchParams.get("offset") || 0);

  // Keep Calls filled from outreach phones even if enrich ran before this feature.
  syncCallLeadsFromOutreach();

  const [{ items, total }, stats] = await Promise.all([
    listCallLeads({ filter, query, limit, offset }),
    getCallStats(),
  ]);

  return NextResponse.json({ ok: true, items, total, stats });
}

export async function POST(request: Request, context: Ctx) {
  const { slug } = await context.params;
  const denied = await guard(slug);
  if (denied) return denied;

  let body: {
    action?: string;
    id?: string;
    disposition?: string;
    note?: string;
    phoneUsed?: string;
    callbackAt?: string;
    status?: string;
    notes?: string;
    nextCallAt?: string | null;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректный JSON" }, { status: 400 });
  }

  const action = body.action?.trim() || "log_attempt";

  if (action === "log_attempt") {
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const disposition = body.disposition as CallDisposition;
    if (!id || !CALL_DISPOSITIONS.includes(disposition)) {
      return NextResponse.json(
        { ok: false, error: "Нужны id и disposition" },
        { status: 400 },
      );
    }
    const result = await logCallAttempt({
      callLeadId: id,
      disposition,
      note: body.note,
      phoneUsed: body.phoneUsed,
      callbackAt: body.callbackAt,
    });
    if (!result) {
      return NextResponse.json({ ok: false, error: "Лид не найден" }, { status: 404 });
    }
    const attempts = await listCallAttempts(id);
    const stats = await getCallStats();
    return NextResponse.json({
      ok: true,
      lead: result.lead,
      attempt: result.attempt,
      attempts,
      stats,
    });
  }

  if (action === "delete") {
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json({ ok: false, error: "Нужен id" }, { status: 400 });
    }
    const ok = await deleteCallLead(id);
    if (!ok) {
      return NextResponse.json({ ok: false, error: "Лид не найден" }, { status: 404 });
    }
    const stats = await getCallStats();
    return NextResponse.json({ ok: true, stats });
  }

  if (action === "update") {
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json({ ok: false, error: "Нужен id" }, { status: 400 });
    }
    const status =
      typeof body.status === "string" &&
      CALL_LEAD_STATUSES.includes(body.status as CallLeadStatus)
        ? (body.status as CallLeadStatus)
        : undefined;
    const lead = await updateCallLead({
      id,
      status,
      notes: typeof body.notes === "string" ? body.notes : undefined,
      nextCallAt:
        body.nextCallAt === null
          ? null
          : typeof body.nextCallAt === "string"
            ? body.nextCallAt
            : undefined,
    });
    if (!lead) {
      return NextResponse.json({ ok: false, error: "Лид не найден" }, { status: 404 });
    }
    const stats = await getCallStats();
    return NextResponse.json({ ok: true, lead, stats });
  }

  return NextResponse.json({ ok: false, error: "Неизвестное действие" }, { status: 400 });
}
