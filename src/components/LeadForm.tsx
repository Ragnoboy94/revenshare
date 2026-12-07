import { IP } from "@/lib/ip";
import styles from "./LeadForm.module.css";

const subject = `Обсуждение проекта ${IP.brand}`;

const body = `Здравствуйте!

Хочу обсудить разработку сайта по модели ${IP.brand}.

Компания / направление:
Какой сайт нужен:
Кратко о задаче:

`;

const mailto = `mailto:${IP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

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

export function LeadForm() {
  return (
    <section className={styles.contact} id="lead" aria-labelledby="lead-title">
      <div className={styles.content}>
        <span className={styles.eyebrow}>Следующий шаг</span>
        <h2 id="lead-title">Обсудим ваш проект?</h2>
        <p className={styles.description}>
          Расскажите, чем занимается ваша компания и какой сайт вам нужен. Я отвечу на письмо и
          помогу разобраться, подойдёт ли вам модель {IP.brand}.
        </p>

        <div className={styles.emailCard}>
          <div className={styles.emailLabel}>
            <span className={styles.mailIcon} aria-hidden="true">
              <IconMail />
            </span>
            Напишите на почту
          </div>
          <a className={styles.email} href={mailto}>
            {IP.email}
          </a>
          <p className={styles.hint}>
            Можно написать в свободной форме — достаточно коротко описать вашу задачу.
          </p>
        </div>

        <a className={`btn btnLg ${styles.button}`} href={mailto}>
          Написать письмо
        </a>

        <p className={styles.privacy}>
          <a href="/privacy">Политика обработки персональных данных</a>
        </p>
      </div>
    </section>
  );
}
