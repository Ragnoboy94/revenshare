import type { ReactNode } from "react";
import styles from "./ContentProse.module.css";

export function ContentProse({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={styles.section}>
      <div className={`${styles.inner}${wide ? ` ${styles.wide}` : ""}`}>{children}</div>
    </div>
  );
}

export function ProseBlock({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.block}>
      {title ? <h2>{title}</h2> : null}
      {children}
    </section>
  );
}
