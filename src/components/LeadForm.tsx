"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  maskContactInput,
  normalizeContact,
  PRIVACY_CONSENT_VERSION,
  validateLeadPayload,
} from "@/lib/lead-validate";
import { IP } from "@/lib/ip";
import styles from "./LeadForm.module.css";

type Status = "idle" | "loading" | "ok" | "error";

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7.5h16v9.5H4V7.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m4.5 8 7.5 5.2L19.5 8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const mailSubject = `Обсуждение проекта ${IP.brand}`;
const mailBody = `Здравствуйте!

Хочу обсудить разработку сайта по модели ${IP.brand}.

Компания / направление:
Какой сайт нужен:
Кратко о задаче:

`;
const mailto = `mailto:${IP.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

export function LeadForm() {
  const formStartedAt = useMemo(() => Date.now(), []);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = event.currentTarget;
    const data = new FormData(form);

    const payload = {
      name: String(data.get("name") ?? ""),
      contact,
      niche: String(data.get("niche") ?? ""),
      comment: String(data.get("comment") ?? ""),
      company: String(data.get("company") ?? ""),
      formStartedAt,
      privacyConsent,
      privacyConsentVersion: PRIVACY_CONSENT_VERSION,
    };

    const local = validateLeadPayload(payload);
    if (!local.ok) {
      if (local.silent) {
        setStatus("ok");
        setMessage("Заявка принята. Свяжемся в ближайшее время.");
        form.reset();
        setContact("");
        setPrivacyConsent(false);
        return;
      }
      setStatus("error");
      setMessage(local.error);
      return;
    }

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...local.data,
          company: payload.company,
          formStartedAt: payload.formStartedAt,
          privacyConsent: true,
          privacyConsentVersion: local.data.privacyConsentVersion,
        }),
      });

      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Не удалось отправить заявку");
      }

      setStatus("ok");
      setMessage("Заявка принята. Свяжемся в ближайшее время.");
      form.reset();
      setContact("");
      setPrivacyConsent(false);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Ошибка отправки");
    }
  }

  const contactNorm = contact ? normalizeContact(contact) : null;
  const contactOk = contactNorm?.kind === "phone" || contactNorm?.kind === "email";
  const contactHint =
    !contact
      ? null
      : contactOk
        ? contactNorm?.kind === "email"
          ? "Email принят"
          : "Номер принят"
        : "Нужен телефон (+7…) или email";

  return (
    <section className={styles.section} id="lead" aria-labelledby="lead-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Следующий шаг</p>
          <h2 id="lead-title">Обсудить проект</h2>
          <p className={styles.sub}>
            Коротко опишите, чем занимаетесь, и телефон или email. На созвоне разберём модель{" "}
            {IP.brand} — демостенд, 10% от суммы оплаченных заказов с сайта или выкуп от 29 000 ₽.
          </p>
          <div className={styles.emailCard}>
            <div className={styles.emailLabel}>
              <span className={styles.mailIcon}>
                <IconMail />
              </span>
              Напишите на почту
            </div>
            <a className={styles.email} href={mailto}>
              {IP.email}
            </a>
            <p className={styles.hint}>
              Можно написать в свободной форме — достаточно коротко описать задачу.
              Или оставьте заявку{" "}
              <span className={styles.hintSide}>справа</span>
              <span className={styles.hintBelow}>ниже</span>.
            </p>
          </div>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate autoComplete="on">
          <div className={styles.hp} aria-hidden="true">
            <label>
              Название компании
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </label>
          </div>

          <label className={styles.field}>
            <input
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={80}
              placeholder=" "
              className="ym-disable-keys ym-hide-content"
            />
            <span className={styles.float}>Имя</span>
          </label>

          <label className={styles.field}>
            <input
              name="contact"
              type="text"
              inputMode="text"
              autoComplete="tel email"
              required
              maxLength={254}
              placeholder=" "
              value={contact}
              onChange={(e) => setContact(maskContactInput(e.target.value, contact))}
              className="ym-disable-keys ym-hide-content"
            />
            <span className={styles.float}>Телефон или email</span>
            {contactHint ? (
              <span className={contactOk ? styles.hintOk : styles.hintBad}>
                {contactHint}
              </span>
            ) : null}
          </label>

          <label className={styles.field}>
            <input
              name="niche"
              type="text"
              required
              maxLength={160}
              placeholder=" "
              className="ym-disable-keys ym-hide-content"
            />
            <span className={styles.float}>Чем занимаетесь</span>
          </label>

          <label className={`${styles.field} ${styles.fieldArea}`}>
            <textarea
              name="comment"
              rows={2}
              maxLength={1000}
              placeholder=" "
              className="ym-disable-keys ym-hide-content"
            />
            <span className={styles.float}>Комментарий (необязательно)</span>
          </label>

          <label className={styles.consent}>
            <input
              type="checkbox"
              name="privacyConsent"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              required
            />
            <span>
              Я согласен на обработку персональных данных для рассмотрения заявки и связи со
              мной.{" "}
              <a href="/personal-data-consent" target="_blank" rel="noopener noreferrer">
                Подробнее
              </a>
            </span>
          </label>
          <button
            type="submit"
            className={`btn btnLg ${styles.submit}`}
            disabled={status === "loading" || !privacyConsent}
          >
            {status === "loading" ? "Отправляем…" : "Отправить заявку"}
          </button>
          {message ? (
            <p
              className={status === "ok" ? styles.ok : styles.err}
              role="status"
              aria-live="polite"
            >
              {message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
