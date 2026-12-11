import {
  getNewRegistrationsRange,
  ruDateToIso,
  scanCheckoNewRegistrations,
  enrichCheckoCompanyEmails,
} from "@/lib/outreach/checko";
import { getOutreachConfig } from "@/lib/outreach-config";
import { splitOkvedLabel } from "@/lib/outreach-okved";
import {
  applyEnrichResults,
  getScanCursor,
  listAllOgrns,
  listPendingEnrich,
  setScanCursor,
  upsertScanResults,
} from "@/lib/outreach-store";

export async function runOutreachScan(options?: {
  maxItems?: number;
  maxPages?: number;
  /** Force start from page 1 (ignore saved cursor). */
  resetCursor?: boolean;
}): Promise<{
  ok: boolean;
  added: number;
  found: number;
  skipped: number;
  total: number;
  from: string;
  to: string;
  startPage: number;
  nextPage: number;
  hasMore: boolean;
  error?: string;
}> {
  const range = getNewRegistrationsRange();
  const from = ruDateToIso(range.from);
  const to = ruDateToIso(range.to);
  const cfg = await getOutreachConfig();
  const maxItems = Math.min(
    Math.max(options?.maxItems ?? 100, 25),
    200,
  );

  const knownOgrns = listAllOgrns();
  const cursor = getScanCursor();
  // Resume only while the same date window still has more pages.
  // Hit the end → next scan starts from page 1 automatically (new regs appear on top).
  const sameWindow =
    Boolean(cursor) &&
    cursor!.from === from &&
    cursor!.to === to &&
    !options?.resetCursor;
  const startPage =
    sameWindow && cursor!.hasMore && cursor!.nextPage > 1
      ? cursor!.nextPage
      : 1;

  try {
    const scan = await scanCheckoNewRegistrations({
      dateFrom: from,
      dateTo: to,
      listOnly: true,
      maxItems,
      maxPages: options?.maxPages ?? cfg.maxPages,
      delayMs: cfg.delayMs,
      skipOgrns: knownOgrns,
      startPage,
    });

    const rows = (scan.declarations ?? [])
      .map((d) => ({
        ogrn: d.applicant?.ogrn || String(d.id || ""),
        inn: d.applicant?.inn,
        name:
          d.applicant?.fullName ||
          d.applicant?.shortName ||
          d.productName ||
          "",
        shortName: d.applicant?.shortName,
        url: d.registryUrl || "",
        registeredAt: d.registrationDate,
      }))
      .filter((r) => r.ogrn && r.url);

    const skipped = scan.skippedKnown ?? 0;
    const { added, total } = await upsertScanResults(rows, {
      from,
      to,
      skipped,
      startPage: scan.startPage ?? startPage,
      nextPage: scan.nextPage,
      hasMore: scan.hasMore,
    });

    // If window exhausted or nothing new left near the end, keep cursor honest.
    if (!scan.hasMore) {
      setScanCursor({
        from,
        to,
        nextPage: 1,
        hasMore: false,
      });
    }

    return {
      ok: true,
      added,
      found: rows.length,
      skipped,
      total,
      from,
      to,
      startPage: scan.startPage ?? startPage,
      nextPage: scan.nextPage,
      hasMore: scan.hasMore,
    };
  } catch (err) {
    return {
      ok: false,
      added: 0,
      found: 0,
      skipped: 0,
      total: 0,
      from,
      to,
      startPage,
      nextPage: startPage,
      hasMore: false,
      error: err instanceof Error ? err.message : "Ошибка скана",
    };
  }
}

export async function runOutreachEnrich(limit?: number): Promise<{
  ok: boolean;
  processed: number;
  withEmail: number;
  error?: string;
}> {
  const cfg = await getOutreachConfig();
  const pending = await listPendingEnrich(limit ?? cfg.enrichPerJob);
  if (pending.length === 0) {
    return { ok: true, processed: 0, withEmail: 0 };
  }

  try {
    const urls = pending.map((c) => c.url);
    const results = await enrichCheckoCompanyEmails(urls);

    const mapped = results.map((row, index) => {
      const company = row.company;
      const okved = splitOkvedLabel(company?.okved);
      return {
        ogrn: company?.ogrn || pending[index]?.ogrn,
        url: company?.url || row.url || pending[index]?.url,
        email: company?.email,
        emails: company?.emails,
        phone: company?.phone,
        phones: company?.phones,
        name: company?.fullName || company?.shortName,
        shortName: company?.shortName,
        inn: company?.inn,
        okvedCode: okved.code || undefined,
        okvedName: okved.name || undefined,
      };
    });

    const { updated, withEmail } = await applyEnrichResults(mapped);
    const blocked = results.some((r) => r.blocked);
    if (blocked) {
      return {
        ok: false,
        processed: updated,
        withEmail,
        error: "Checko ограничил доступ (капча/лимит)",
      };
    }
    return {
      ok: true,
      processed: updated,
      withEmail,
    };
  } catch (err) {
    return {
      ok: false,
      processed: 0,
      withEmail: 0,
      error: err instanceof Error ? err.message : "Ошибка enrich",
    };
  }
}
