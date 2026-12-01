import { FAQ_ITEMS, FAQ_TEASER_ITEMS } from "@/lib/faq";
import styles from "./FAQ.module.css";

export function FAQ({
  showHeader = true,
  id = "faq",
  teaser = false,
}: {
  showHeader?: boolean;
  id?: string;
  teaser?: boolean;
}) {
  const items = teaser ? FAQ_TEASER_ITEMS : FAQ_ITEMS;

  return (
    <section
      className={`${styles.section}${showHeader ? "" : ` ${styles.compact}`}`}
      id={id || undefined}
      aria-labelledby={showHeader ? "faq-title" : undefined}
    >
      <div className={styles.inner}>
        {showHeader ? (
          <>
            <p className={styles.eyebrow}>Ответы</p>
            <h2 id="faq-title">Ответы на важные вопросы</h2>
            <p className={styles.sub}>
              Предоплата, демостенд, 10%, выкуп, код и хостинг — коротко и по делу.
            </p>
          </>
        ) : null}
        <div className={styles.list}>
          {items.map((item) => (
            <details key={item.q} className={styles.item}>
              <summary>
                <span>{item.q}</span>
              </summary>
              <div className={styles.answer}>
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
