import Link from "next/link";
import styles from "./HomePillars.module.css";

const PILLARS = [
  {
    href: "/razrabotka-sajta-bez-predoplaty",
    title: "Без предоплаты",
    text: "Как устроена модель: демостенд, 10% от оплаченных заказов и понятный выход.",
  },
  {
    href: "/kak-rabotaet",
    title: "Как работает",
    text: "Созвон → демостенд → договор → публикация → сверка.",
  },
  {
    href: "/usloviya",
    title: "Условия",
    text: "0 ₽ за разработку, хостинг 3 мес. оплачиваете вы, 10% от оплаченных заказов, выкуп от 29 000 ₽.",
  },
  {
    href: "/komu-podhodit",
    title: "Кому подходит",
    text: "Онлайн-заявки, маржа и готовность к прозрачному учёту.",
  },
  {
    href: "/sravnenie",
    title: "Сравнение",
    text: "Чем модель отличается от оплаты студии за макет вперёд.",
  },
  {
    href: "/faq",
    title: "FAQ",
    text: "Предоплата, демо, код, хостинг, реклама и выкуп — коротко.",
  },
] as const;

export function HomePillars() {
  return (
    <section className={`${styles.section} ${styles.alt}`} aria-labelledby="pillars-title">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Разделы</p>
        <h2 id="pillars-title">Разберите модель по страницам</h2>
        <p className={styles.sub}>
          На главной — самое важное о RevenShare. Подробности, направления работы и ответы на
          вопросы — в соответствующих разделах сайта.
        </p>
        <ul className={styles.grid}>
          {PILLARS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.card}>
                <p className={styles.cardTitle}>
                  <span className={styles.mark} aria-hidden="true" />
                  {item.title}
                </p>
                <p className={styles.cardText}>{item.text}</p>
                <span className={styles.more}>Открыть →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
