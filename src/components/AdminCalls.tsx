"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CallAttempt,
  CallDisposition,
  CallLead,
  CallLeadFilter,
  CallLeadStatus,
  CallStats,
} from "@/lib/calls-store";
import { normalizeRuPhone } from "@/lib/phone";
import styles from "./AdminCalls.module.css";

type Props = {
  apiBase: string;
  onStats?: (stats: CallStats) => void;
};

const STATUS_LABEL: Record<CallLeadStatus, string> = {
  new: "Новый",
  in_progress: "В работе",
  callback: "Перезвон",
  interested: "Интерес",
  won: "Успех",
  lost: "Отказ",
  dnc: "Не звонить",
};

const DISPOSITION_LABEL: Record<CallDisposition, string> = {
  no_answer: "Не взяли",
  busy: "Занято",
  voicemail: "Автоответчик",
  wrong_number: "Неверный номер",
  gatekeeper: "Секретарь",
  callback: "Перезвонить",
  interested: "Интерес",
  not_interested: "Не интересно",
  meeting: "Встреча / демо",
  dnc: "Не звонить",
};

const FILTERS: Array<{ id: CallLeadFilter; label: string }> = [
  { id: "due", label: "К прозвону" },
  { id: "callback", label: "Перезвон" },
  { id: "interested", label: "Интерес" },
  { id: "in_progress", label: "В работе" },
  { id: "new", label: "Новые" },
  { id: "lost", label: "Отказ" },
  { id: "dnc", label: "Не звонить" },
  { id: "all", label: "Все" },
];

function statusBadgeClass(status: CallLeadStatus): string {
  if (status === "new") return `${styles.badge} ${styles.badgeNew}`;
  if (status === "callback") return `${styles.badge} ${styles.badgeCallback}`;
  if (status === "interested" || status === "won")
    return `${styles.badge} ${styles.badgeInterested}`;
  if (status === "lost" || status === "dnc")
    return `${styles.badge} ${styles.badgeLost}`;
  return styles.badge;
}

function formatWhen(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function telHref(phone: string): string {
  const n = normalizeRuPhone(phone);
  if (n) return `tel:${n}`;
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "#";
}

function defaultCallbackLocal(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localInputToIso(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

export function AdminCalls({ apiBase, onStats }: Props) {
  const [filter, setFilter] = useState<CallLeadFilter>("due");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<CallLead[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<CallStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [active, setActive] = useState<CallLead | null>(null);
  const [attempts, setAttempts] = useState<CallAttempt[]>([]);
  const [disposition, setDisposition] =
    useState<CallDisposition>("no_answer");
  const [note, setNote] = useState("");
  const [callbackAt, setCallbackAt] = useState(defaultCallbackLocal);
  const [phoneUsed, setPhoneUsed] = useState("");
  const [saving, setSaving] = useState(false);
  const onStatsRef = useRef(onStats);
  onStatsRef.current = onStats;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        filter,
        limit: "80",
      });
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`${apiBase}/calls?${params}`);
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        items?: CallLead[];
        total?: number;
        stats?: CallStats;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Не удалось загрузить");
      }
      setItems(json.items ?? []);
      setTotal(json.total ?? 0);
      setStats(json.stats ?? null);
      if (json.stats) onStatsRef.current?.(json.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [apiBase, filter, query]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, query ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [load, query]);

  async function openLead(lead: CallLead) {
    setActive(lead);
    setDisposition("no_answer");
    setNote("");
    setCallbackAt(defaultCallbackLocal());
    setPhoneUsed(lead.phone);
    setAttempts([]);
    try {
      const res = await fetch(`${apiBase}/calls?id=${encodeURIComponent(lead.id)}`);
      const json = (await res.json()) as {
        ok?: boolean;
        lead?: CallLead;
        attempts?: CallAttempt[];
        error?: string;
      };
      if (res.ok && json.ok && json.lead) {
        setActive(json.lead);
        setAttempts(json.attempts ?? []);
        setPhoneUsed(json.lead.phone);
      }
    } catch {
      /* keep list snapshot */
    }
  }

  async function deleteLead(lead: CallLead) {
    if (
      !window.confirm(
        `Удалить «${lead.shortName || lead.name}» из звонков?`,
      )
    ) {
      return;
    }
    setError("");
    try {
      const res = await fetch(`${apiBase}/calls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id: lead.id }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        stats?: CallStats;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Не удалось удалить");
      }
      if (active?.id === lead.id) setActive(null);
      if (json.stats) {
        setStats(json.stats);
        onStatsRef.current?.(json.stats);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  async function submitAttempt() {
    if (!active) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/calls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "log_attempt",
          id: active.id,
          disposition,
          note,
          phoneUsed,
          callbackAt:
            disposition === "callback"
              ? localInputToIso(callbackAt)
              : undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        lead?: CallLead;
        attempts?: CallAttempt[];
        stats?: CallStats;
      };
      if (!res.ok || !json.ok || !json.lead) {
        throw new Error(json.error || "Не удалось сохранить");
      }
      setActive(json.lead);
      setAttempts(json.attempts ?? []);
      if (json.stats) setStats(json.stats);
      setItems((prev) =>
        prev.map((item) => (item.id === json.lead!.id ? json.lead! : item)),
      );
      setNote("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  }

  const phones = useMemo(() => {
    if (!active) return [];
    const list = active.phones.length ? active.phones : [active.phone];
    return Array.from(new Set(list.filter(Boolean)));
  }, [active]);

  return (
    <div className={styles.root}>
      {stats ? (
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.due}</span>
            <span className={styles.statLabel}>К прозвону</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.attemptsToday}</span>
            <span className={styles.statLabel}>Звонков сегодня</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.conversationsToday}</span>
            <span className={styles.statLabel}>Разговоров сегодня</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.callback}</span>
            <span className={styles.statLabel}>Перезвоны</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.interested}</span>
            <span className={styles.statLabel}>Интерес</span>
          </div>
        </div>
      ) : null}

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={
                filter === f.id
                  ? `${styles.filterBtn} ${styles.filterBtnActive}`
                  : styles.filterBtn
              }
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className={styles.search}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Компания, ИНН, телефон…"
          aria-label="Поиск звонков"
        />
        <button type="button" className={styles.btn} onClick={() => void load()}>
          Обновить
        </button>
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}

      <div className={styles.tableWrap}>
        {loading && items.length === 0 ? (
          <p className={styles.hint}>Загрузка…</p>
        ) : items.length === 0 ? (
          <p className={styles.empty}>
            Пока пусто. Номера появятся после enrich в рассылке, когда Checko
            найдёт телефон.
          </p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Компания</th>
                <th>Телефон</th>
                <th>Статус</th>
                <th>Попытки</th>
                <th>След.</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <div className={styles.company}>
                      <span className={styles.companyName}>
                        {lead.shortName || lead.name}
                      </span>
                      <span className={styles.meta}>
                        {[
                          lead.inn ? `ИНН ${lead.inn}` : null,
                          lead.okvedCode
                            ? `${lead.okvedCode}${lead.okvedName ? ` — ${lead.okvedName}` : ""}`
                            : null,
                          lead.registeredAt
                            ? `рег. ${lead.registeredAt}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  </td>
                  <td>
                    <a className={styles.phoneLink} href={telHref(lead.phone)}>
                      {lead.phone}
                    </a>
                    {lead.phones.length > 1 ? (
                      <div className={styles.meta}>
                        +{lead.phones.length - 1} ещё
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <span className={statusBadgeClass(lead.status)}>
                      {STATUS_LABEL[lead.status]}
                    </span>
                    {lead.lastDisposition ? (
                      <div className={styles.meta}>
                        {DISPOSITION_LABEL[lead.lastDisposition]}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    {lead.attemptsCount}
                    {lead.lastAttemptAt ? (
                      <div className={styles.meta}>
                        {formatWhen(lead.lastAttemptAt)}
                      </div>
                    ) : null}
                  </td>
                  <td>{formatWhen(lead.nextCallAt)}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnPrimary}`}
                        onClick={() => void openLead(lead)}
                      >
                        Звонок
                      </button>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnDanger}`}
                        onClick={() => void deleteLead(lead)}
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className={styles.hint}>
        Показано {items.length} из {total}
        {loading ? " · обновление…" : ""}
        {filter === "due"
          ? " · «К прозвону» = новые и те, у кого подошёл next call"
          : ""}
      </p>

      {active ? (
        <div
          className={styles.overlay}
          role="presentation"
          onClick={() => setActive(null)}
        >
          <div
            className={styles.panel}
            role="dialog"
            aria-label="Лог звонка"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 className={styles.panelTitle}>
                  {active.shortName || active.name}
                </h2>
                <p className={styles.meta}>
                  {active.inn ? `ИНН ${active.inn}` : active.ogrn}
                  {active.checkoUrl ? (
                    <>
                      {" · "}
                      <a href={active.checkoUrl} target="_blank" rel="noreferrer">
                        Checko
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
              <button
                type="button"
                className={styles.panelClose}
                aria-label="Закрыть"
                onClick={() => setActive(null)}
              >
                ×
              </button>
            </div>

            <p>
              <a className={styles.phoneLink} href={telHref(phoneUsed || active.phone)}>
                {phoneUsed || active.phone}
              </a>
            </p>

            {phones.length > 1 ? (
              <label className={styles.field}>
                <span>Номер</span>
                <select
                  value={phoneUsed}
                  onChange={(e) => setPhoneUsed(e.target.value)}
                >
                  {phones.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <label className={styles.field}>
              <span>Исход звонка</span>
              <select
                value={disposition}
                onChange={(e) =>
                  setDisposition(e.target.value as CallDisposition)
                }
              >
                {(Object.keys(DISPOSITION_LABEL) as CallDisposition[]).map(
                  (d) => (
                    <option key={d} value={d}>
                      {DISPOSITION_LABEL[d]}
                    </option>
                  ),
                )}
              </select>
            </label>

            {disposition === "callback" ? (
              <label className={styles.field}>
                <span>Когда перезвонить</span>
                <input
                  type="datetime-local"
                  value={callbackAt}
                  onChange={(e) => setCallbackAt(e.target.value)}
                />
              </label>
            ) : null}

            <label className={styles.field}>
              <span>Заметка</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Коротко: с кем говорили, что сказали…"
              />
            </label>

            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                disabled={saving}
                onClick={() => void submitAttempt()}
              >
                {saving ? "Сохранение…" : "Сохранить исход"}
              </button>
              {disposition === "dnc" ? (
                <span className={styles.meta}>Уйдёт из очереди</span>
              ) : null}
            </div>

            {attempts.length > 0 ? (
              <div className={styles.attempts}>
                <strong>История</strong>
                {attempts.map((a) => (
                  <div key={a.id} className={styles.attempt}>
                    <div className={styles.attemptHead}>
                      <span>{DISPOSITION_LABEL[a.disposition]}</span>
                      <span className={styles.meta}>{formatWhen(a.calledAt)}</span>
                    </div>
                    {a.note ? <p className={styles.attemptNote}>{a.note}</p> : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
