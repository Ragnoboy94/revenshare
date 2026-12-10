import { absoluteUrl, allPublicPaths } from "@/lib/seo-pages";
import { siteBaseUrl } from "@/lib/seo";

/** Public key file at /{key}.txt — same value IndexNow verifies. */
export const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY?.trim() || "f3ccc0424e0c3a9bd39a4be2c9b9dbf9";

const ENDPOINT = "https://api.indexnow.org/indexnow";

export type IndexNowResult = {
  ok: boolean;
  status: number;
  submitted: number;
  host: string;
  skipped?: string;
  body?: string;
};

function productionHost(): string | null {
  try {
    const host = new URL(siteBaseUrl()).hostname;
    if (!host || host === "localhost" || host.endsWith(".localhost")) {
      return null;
    }
    return host;
  } catch {
    return null;
  }
}

/** Notify IndexNow (Bing/Yandex/Seznam/Naver/Yep/…) about URL changes. */
export async function submitIndexNow(
  urls: string[],
  options?: { force?: boolean },
): Promise<IndexNowResult> {
  const host = productionHost();
  if (!host && !options?.force) {
    return {
      ok: true,
      status: 0,
      submitted: 0,
      host: "",
      skipped: "non-production host",
    };
  }

  const resolvedHost = host || new URL(siteBaseUrl()).hostname;
  const key = INDEXNOW_KEY;
  const unique = [...new Set(urls.map((u) => u.trim()).filter(Boolean))];
  if (unique.length === 0) {
    return {
      ok: true,
      status: 0,
      submitted: 0,
      host: resolvedHost,
      skipped: "empty url list",
    };
  }

  const payload = {
    host: resolvedHost,
    key,
    keyLocation: `https://${resolvedHost}/${key}.txt`,
    urlList: unique,
  };

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });

  const body = await res.text().catch(() => "");
  // 200/202 = accepted; some engines also return 422 for duplicates — treat 2xx as ok
  const ok = res.status >= 200 && res.status < 300;
  return {
    ok,
    status: res.status,
    submitted: unique.length,
    host: resolvedHost,
    body: body.slice(0, 500) || undefined,
  };
}

export async function submitAllPublicIndexNow(
  options?: { force?: boolean },
): Promise<IndexNowResult> {
  const urls = allPublicPaths().map((p) => absoluteUrl(p.path));
  return submitIndexNow(urls, options);
}
