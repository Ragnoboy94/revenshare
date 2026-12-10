import { ensureAppSchema, kvGet, kvSet } from "@/lib/db";

export type OutreachLetterConfig = {
  /** Тема, плейсхолдер {{company}} */
  subjectTemplate: string;
  /** Текст письма, плейсхолдер {{company}} */
  textTemplate: string;
};

export type OutreachScheduleConfig = {
  enabled: boolean;
  /** Интервал тика, минуты (15–1440) */
  intervalMinutes: number;
  autoScan: boolean;
  autoEnrich: boolean;
  autoSend: boolean;
  /** Сколько писем за один тик */
  sendPerTick: number;
};

export function defaultSchedule(): OutreachScheduleConfig {
  return {
    enabled: false,
    intervalMinutes: 60,
    autoScan: true,
    autoEnrich: true,
    autoSend: false,
    sendPerTick: 10,
  };
}

export type OutreachRuntimeConfig = {
  delayMs: number;
  enrichDelayMs: number;
  enrichPerJob: number;
  maxPages: number;
  headed: boolean;
  /** Пауза между письмами при массовой отправке, мс */
  sendDelayMs: number;
  /** Макс. писем за одно нажатие «Отправить» */
  sendBatchLimit: number;
  operatorEmail: string;
  letter: OutreachLetterConfig;
  /** Tracks DEFAULT_LETTER pushes into persisted config. */
  letterRevision?: number;
  schedule: OutreachScheduleConfig;
};

/** Bump to push DEFAULT_LETTER over stored SQLite template on next read. */
export const LETTER_REVISION = 6;

export const DEFAULT_LETTER: OutreachLetterConfig = {
  subjectTemplate: "Информация для «{{short_name}}» (ИНН {{inn}})",
  textTemplate: `Уважаемые представители «{{short_name}}» (ИНН {{inn}})!

Обращаюсь непосредственно к вашей организации в связи со сведениями, опубликованными в Едином государственном реестре юридических лиц.

Согласно сведениям ЕГРЮЛ, {{event_description}}.

Основной заявительный вид деятельности организации: {{okved_code}} — «{{okved_name}}».

При запуске нового бизнеса одной из практических задач становится формирование его представления в интернете. Потенциальным клиентам и партнёрам важно понимать, чем занимается организация, какие товары или услуги предлагает, в каком регионе работает и как с ней связаться.

На собственном сайте организация может размещать сведения о своей деятельности, направлениях работы, продукции, услугах и контактную информацию.

При изменении направлений деятельности организации может потребоваться актуализация информации, размещённой на её сайте.

С уважением,

{{fromName}}
ИП Махнев Сергей Александрович
RevenShare
info@revenshare.ru
{{phone}}`,
};

function defaultsFromEnv(): OutreachRuntimeConfig {
  return {
    delayMs: Number(process.env.OUTREACH_CHECKO_DELAY_MS || 1800),
    enrichDelayMs: Number(process.env.OUTREACH_CHECKO_ENRICH_DELAY_MS || 9000),
    enrichPerJob: Number(process.env.OUTREACH_CHECKO_ENRICH_PER_JOB || 12),
    maxPages: Number(process.env.OUTREACH_CHECKO_MAX_PAGES || 40),
    headed: process.env.OUTREACH_CHECKO_HEADED === "1",
    sendDelayMs: Number(process.env.OUTREACH_SEND_DELAY_MS || 1500),
    sendBatchLimit: Number(process.env.OUTREACH_SEND_BATCH_LIMIT || 50),
    operatorEmail:
      process.env.OUTREACH_OPERATOR_EMAIL?.trim() ||
      process.env.OUTREACH_MAIL_OVERRIDE_TO?.trim() ||
      "",
    letter: { ...DEFAULT_LETTER },
    schedule: defaultSchedule(),
  };
}

function clampSchedule(
  raw: Partial<OutreachScheduleConfig> | undefined,
  base: OutreachScheduleConfig,
): OutreachScheduleConfig {
  const s = { ...base, ...(raw || {}) };
  return {
    enabled: Boolean(s.enabled),
    intervalMinutes: Math.min(
      1440,
      Math.max(15, Number(s.intervalMinutes) || base.intervalMinutes),
    ),
    autoScan: Boolean(s.autoScan),
    autoEnrich: Boolean(s.autoEnrich),
    autoSend: Boolean(s.autoSend),
    sendPerTick: Math.min(
      100,
      Math.max(1, Number(s.sendPerTick) || base.sendPerTick),
    ),
  };
}

function clampConfig(raw: Partial<OutreachRuntimeConfig>): OutreachRuntimeConfig {
  const base = defaultsFromEnv();
  return {
    delayMs: Math.max(0, Number(raw.delayMs ?? base.delayMs) || 0),
    enrichDelayMs: Math.max(0, Number(raw.enrichDelayMs ?? base.enrichDelayMs) || 0),
    enrichPerJob: Math.min(
      50,
      Math.max(1, Number(raw.enrichPerJob ?? base.enrichPerJob) || 12),
    ),
    maxPages: Math.min(
      200,
      Math.max(1, Number(raw.maxPages ?? base.maxPages) || 40),
    ),
    headed: Boolean(raw.headed ?? base.headed),
    sendDelayMs: Math.max(0, Number(raw.sendDelayMs ?? base.sendDelayMs) || 0),
    sendBatchLimit: Math.min(
      200,
      Math.max(1, Number(raw.sendBatchLimit ?? base.sendBatchLimit) || 50),
    ),
    operatorEmail:
      typeof raw.operatorEmail === "string"
        ? raw.operatorEmail.trim()
        : base.operatorEmail,
    letter: {
      subjectTemplate:
        typeof raw.letter?.subjectTemplate === "string" &&
        raw.letter.subjectTemplate.trim()
          ? raw.letter.subjectTemplate.trim()
          : base.letter.subjectTemplate,
      textTemplate:
        typeof raw.letter?.textTemplate === "string" &&
        raw.letter.textTemplate.trim()
          ? raw.letter.textTemplate
          : base.letter.textTemplate,
    },
    schedule: clampSchedule(raw.schedule, base.schedule),
  };
}

export async function readOutreachConfig(): Promise<OutreachRuntimeConfig> {
  ensureAppSchema();
  try {
    const raw = kvGet("outreach_config");
    if (!raw) {
      const fresh = defaultsFromEnv();
      kvSet("outreach_config", { ...fresh, letterRevision: LETTER_REVISION });
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<OutreachRuntimeConfig> & {
      letterRevision?: number;
    };
    const cfg = clampConfig(parsed);
    const rev = Number(parsed.letterRevision) || 0;
    if (rev < LETTER_REVISION) {
      cfg.letter = { ...DEFAULT_LETTER };
      kvSet("outreach_config", { ...cfg, letterRevision: LETTER_REVISION });
    }
    return cfg;
  } catch {
    return defaultsFromEnv();
  }
}

export async function writeOutreachConfig(
  patch: Omit<Partial<OutreachRuntimeConfig>, "letter" | "schedule"> & {
    letter?: Partial<OutreachLetterConfig>;
    schedule?: Partial<OutreachScheduleConfig>;
  },
): Promise<OutreachRuntimeConfig> {
  const current = await readOutreachConfig();
  const next = clampConfig({
    ...current,
    ...patch,
    letter: {
      ...current.letter,
      ...(patch.letter || {}),
    },
    schedule: {
      ...current.schedule,
      ...(patch.schedule || {}),
    },
  });
  kvSet("outreach_config", { ...next, letterRevision: LETTER_REVISION });
  invalidateOutreachConfigCache();
  cached = next;
  cachedAt = Date.now();
  return next;
}

/** Синхронный кэш после первого чтения — для hot path checko (опционально). */
let cached: OutreachRuntimeConfig | null = null;
let cachedAt = 0;

export async function getOutreachConfig(): Promise<OutreachRuntimeConfig> {
  const now = Date.now();
  if (cached && now - cachedAt < 2000) return cached;
  cached = await readOutreachConfig();
  cachedAt = now;
  return cached;
}

export function invalidateOutreachConfigCache(): void {
  cached = null;
  cachedAt = 0;
}

/** Для sync-путей (checko/letter). Без файла — дефолты из env. */
export function peekOutreachConfigSync(): OutreachRuntimeConfig {
  return cached ?? defaultsFromEnv();
}

export function applyLetterPlaceholders(
  template: string,
  vars: Record<string, string>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? "");
}
