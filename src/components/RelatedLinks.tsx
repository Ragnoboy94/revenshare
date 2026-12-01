import Link from "next/link";
import styles from "./RelatedLinks.module.css";

export type RelatedItem = { href: string; title: string; text: string };

export function RelatedLinks({
  items,
  title = "Читайте также",
}: {
  items: RelatedItem[];
  title?: string;
}) {
  if (items.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="related-title">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Навигация</p>
        <h2 id="related-title" className={styles.title}>
          {title}
        </h2>
        <ul className={styles.grid}>
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.card}>
                <p className={styles.cardTitle}>{item.title}</p>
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
