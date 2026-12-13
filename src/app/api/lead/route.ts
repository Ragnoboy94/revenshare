import { NextResponse } from "next/server";
import { validateLeadPayload } from "@/lib/lead-validate";
import { addLead } from "@/lib/leads-store";
import { formatClientIp } from "@/lib/client-ip";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`lead:${ip}`, 8, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: "Слишком много заявок. Попробуйте чуть позже." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Некорректный JSON" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректный JSON" }, { status: 400 });
  }

  const validated = validateLeadPayload({
    name: typeof body.name === "string" ? body.name : "",
    contact: typeof body.contact === "string" ? body.contact : "",
    niche: typeof body.niche === "string" ? body.niche : "",
    comment: typeof body.comment === "string" ? body.comment : "",
    company: typeof body.company === "string" ? body.company : "",
    formStartedAt: typeof body.formStartedAt === "number" ? body.formStartedAt : undefined,
    privacyConsent: body.privacyConsent === true,
    privacyConsentVersion:
      typeof body.privacyConsentVersion === "string"
        ? body.privacyConsentVersion
        : undefined,
  });

  if (!validated.ok) {
    // Honeypot / too-fast: pretend success so bots don't learn
    if (validated.silent) {
      return NextResponse.json({ ok: true, via: "ignored" });
    }
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  const { name, contact, niche, comment, privacyConsentVersion } = validated.data;

  let leadId: string;
  try {
    const lead = await addLead({
      name,
      contact,
      niche,
      comment,
      consentVersion: privacyConsentVersion,
      consentIp: ip,
    });
    leadId = lead.id;
  } catch (err) {
    console.error("Failed to store lead:", err);
    return NextResponse.json(
      { ok: false, error: "Не удалось сохранить заявку" },
      { status: 500 },
    );
  }

  const esc = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const text = [
    "<b>Новая заявка RevenShare</b>",
    `<b>ID:</b> ${esc(leadId)}`,
    `<b>Имя:</b> ${esc(name)}`,
    `<b>Контакт:</b> ${esc(contact)}`,
    `<b>Чем занимаетесь:</b> ${esc(niche)}`,
    comment ? `<b>Комментарий:</b> ${esc(comment)}` : null,
    `<b>IP:</b> ${esc(formatClientIp(ip))}`,
  ]
    .filter(Boolean)
    .join("\n");

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const telegramApiBase = (
    process.env.TELEGRAM_API_BASE?.trim() || "https://api.telegram.org"
  ).replace(/\/$/, "");

  if (token && chatId) {
    try {
      const tg = await fetch(`${telegramApiBase}/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (!tg.ok) {
        console.error("Telegram send failed:", await tg.text());
        return NextResponse.json({ ok: true, id: leadId, via: "store" });
      }
      return NextResponse.json({ ok: true, id: leadId, via: "telegram+store" });
    } catch (err) {
      console.error("Telegram error:", err);
      return NextResponse.json({ ok: true, id: leadId, via: "store" });
    }
  }

  console.info("[lead]", text);
  return NextResponse.json({ ok: true, id: leadId, via: "store" });
}
