import styles from "./CompareTable.module.css";

export type CompareRow = { criterion: string; studio: string; reven: string };

export function CompareTable({
  eyebrow = "Сравнение",
  title,
  sub,
  rows,
}: {
  eyebrow?: string;
  title?: string;
  sub?: string;
  rows: CompareRow[];
}) {
  return (
    <section className={styles.section} aria-labelledby={title ? "compare-title" : undefined}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        {title ? <h2 id="compare-title">{title}</h2> : null}
        {sub ? <p className={styles.sub}>{sub}</p> : null}
        <div className={styles.wrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Критерий</th>
                <th scope="col">Обычная студия</th>
                <th scope="col">RevenShare</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.criterion}>
                  <td className={styles.criterion}>{row.criterion}</td>
                  <td>{row.studio}</td>
                  <td className={styles.accentCol}>{row.reven}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
