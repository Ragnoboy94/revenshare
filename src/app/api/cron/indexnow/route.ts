import { NextResponse } from "next/server";
import { submitAllPublicIndexNow } from "@/lib/indexnow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const secret =
    process.env.INDEXNOW_CRON_SECRET?.trim() ||
    process.env.OUTREACH_CRON_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "";
  if (!secret) return false;
  const header = request.headers.get("authorization") || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const query = new URL(request.url).searchParams.get("secret") || "";
  return bearer === secret || query === secret;
}

/** Manual / cron ping of all public URLs to IndexNow. */
export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await submitAllPublicIndexNow({ force: true });
    return NextResponse.json({ ok: result.ok, result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "IndexNow failed",
      },
      { status: 500 },
    );
  }
}
