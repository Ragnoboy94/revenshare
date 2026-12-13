function normalizeIp(raw: string): string {
  let ip = raw.trim().replace(/^\[|\]$/g, "");
  if (ip.toLowerCase().startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  return ip;
}

function isLoopbackIp(ip: string): boolean {
  const n = ip.toLowerCase();
  return (
    n === "127.0.0.1" ||
    n === "::1" ||
    n === "0:0:0:0:0:0:0:1" ||
    n === "localhost"
  );
}

/**
 * Client IP behind our single nginx hop.
 * Prefer X-Real-IP (nginx sets $remote_addr); then rightmost X-Forwarded-For
 * so a forged left-side value cannot win.
 */
export function clientIp(request: Request): string {
  const real = request.headers.get("x-real-ip");
  if (real) {
    const n = normalizeIp(real);
    if (n) return n;
  }

  const xf = request.headers.get("x-forwarded-for");
  if (xf) {
    const parts = xf
      .split(",")
      .map((part) => normalizeIp(part))
      .filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const part = parts[i]!;
      if (!isLoopbackIp(part)) return part;
    }
    if (parts[0]) return parts[0];
  }

  const runtimeIp = (request as { ip?: string }).ip;
  if (typeof runtimeIp === "string" && runtimeIp.trim()) {
    return normalizeIp(runtimeIp);
  }

  return "unknown";
}

/** Admin / Telegram label for a stored IP. */
export function formatClientIp(ip?: string | null): string {
  if (!ip) return "—";
  const n = normalizeIp(ip);
  if (!n || n === "unknown") return "—";
  if (isLoopbackIp(n)) return "локально";
  return n;
}
