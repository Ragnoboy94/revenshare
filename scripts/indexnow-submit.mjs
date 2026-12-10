/**
 * Post-deploy IndexNow ping for all public sitemap URLs.
 * Usage: node scripts/indexnow-submit.mjs
 * Env: NEXT_PUBLIC_SITE_URL (or INDEXNOW_HOST), INDEXNOW_KEY, INDEXNOW_FORCE=1
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const KEY =
  process.env.INDEXNOW_KEY?.trim() || "f3ccc0424e0c3a9bd39a4be2c9b9dbf9";

function siteBase() {
  const raw =
    process.env.INDEXNOW_HOST?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.OUTREACH_SITE_URL?.trim() ||
    "https://revenshare.ru";
  return raw.replace(/\/$/, "");
}

function loadPaths() {
  // Keep in sync with src/lib/seo-pages.ts allPublicPaths()
  const seo = readFileSync(join(root, "src/lib/seo-pages.ts"), "utf8");
  const paths = [...seo.matchAll(/path:\s*"(\/[^"]*)"/g)].map((m) => m[1]);
  const uniq = [...new Set(["/", ...paths])];
  return uniq;
}

const base = siteBase();
let host;
try {
  host = new URL(base).hostname;
} catch {
  console.error("bad site url", base);
  process.exit(1);
}

if (
  (host === "localhost" || host.endsWith(".localhost")) &&
  process.env.INDEXNOW_FORCE !== "1"
) {
  console.log("skip IndexNow on local host", host);
  process.exit(0);
}

const urlList = loadPaths().map((p) =>
  p === "/" ? base : `${base}${p.startsWith("/") ? p : `/${p}`}`,
);

const payload = {
  host,
  key: KEY,
  keyLocation: `https://${host}/${KEY}.txt`,
  urlList,
};

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

const text = await res.text().catch(() => "");
console.log(
  JSON.stringify(
    {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      submitted: urlList.length,
      host,
      body: text.slice(0, 300) || undefined,
    },
    null,
    2,
  ),
);

process.exit(res.status >= 200 && res.status < 300 ? 0 : 1);
