import styles from "./TermsClear.module.css";

const TERMS = [
  {
    title: "0 ₽ предоплаты",
    text: "Разработку делаем за свой счёт — без оплаты «за макет».",
  },
  {
    title: "Демо до договора",
    text: "Сайт на демостенде: правки дизайна и функций, пока не устроит.",
  },
  {
    title: "Хостинг: 3 мес. за ваш счёт",
    text: "Подготавливаем хостинг и публикуем сайт. Стоимость трёх месяцев оплачиваете вы.",
  },
  {
    title: "10% от оплаченных заказов",
    text: "От суммы оплаченных заказов клиентов, пришедших с сайта, включая повторные.",
  },
  {
    title: "Выкуп от 29 000 ₽",
    text: "Если через 3 месяца оплаченных заказов с сайта нет — понятный выход.",
  },
  {
    title: "Сверка раз в месяц",
    text: "Атрибуция и выплаты по договору — без скрытых абоненток.",
  },
] as const;

export function TermsClear({
  showHeader = true,
  id = "terms",
}: {
  showHeader?: boolean;
  id?: string;
}) {
  return (
    <section
      className={`${styles.section}${showHeader ? "" : ` ${styles.compact}`}`}
      id={id || undefined}
      aria-labelledby={showHeader ? "terms-title" : undefined}
    >
      <div className={styles.inner}>
        {showHeader ? (
          <>
            <p className={styles.eyebrow}>Условия</p>
            <h2 id="terms-title">Прозрачные условия</h2>
            <p className={styles.sub}>
              Цифры и правила видны до заявки: без предоплаты, с понятным процентом и выходом.
            </p>
          </>
        ) : null}
        <ul className={styles.grid}>
          {TERMS.map((item) => (
            <li key={item.title} className={styles.card}>
              <span className={styles.mark} aria-hidden="true" />
              <div>
                <p className={styles.cardTitle}>{item.title}</p>
                <p className={styles.cardText}>{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
