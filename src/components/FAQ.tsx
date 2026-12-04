"use client";

import Link from "next/link";
import { useEffect } from "react";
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

  useEffect(() => {
    function openFromHash() {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      const el = document.getElementById(raw);
      if (!(el instanceof HTMLDetailsElement)) return;
      el.open = true;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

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
              Предоплата, демостенд, 10% от оплаченных заказов, выкуп, код и хостинг — коротко.
            </p>
          </>
        ) : null}
        <div className={styles.list}>
          {items.map((item) => (
            <details key={item.id} id={item.id} className={styles.item}>
              <summary>
                <span>{item.q}</span>
              </summary>
              <div className={styles.answer}>
                <p>{item.a}</p>
                {item.articleHref ? (
                  <p className={styles.more}>
                    <Link href={item.articleHref}>Подробнее в статье →</Link>
                  </p>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
