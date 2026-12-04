"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CASES } from "@/content/cases";
import styles from "./HomeTeasers.module.css";

export function CaseCarousel() {
  const labelId = useId();
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const total = CASES.length;
  const item = CASES[index] ?? CASES[0];

  function go(dir: -1 | 1) {
    setIndex((current) => (current + dir + total) % total);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowLeft") {
        setIndex((current) => (current - 1 + total) % total);
      }
      if (event.key === "ArrowRight") {
        setIndex((current) => (current + 1) % total);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  if (!item) return null;

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-roledescription="карусель"
      aria-labelledby={labelId}
    >
      <p id={labelId} className={styles.visuallyHidden}>
        Примеры из портфолио
      </p>

      <div className={styles.carouselControls}>
        <div className={styles.carouselNav} aria-label="Листать кейсы">
          <button
            type="button"
            className={styles.cornerBtn}
            onClick={() => go(-1)}
            aria-label="Предыдущий кейс"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <p className={styles.carouselCount} aria-live="polite">
            <span className={styles.carouselCurrent}>{index + 1}</span>
            <span className={styles.carouselSep}>/</span>
            <span>{total}</span>
          </p>
          <button
            type="button"
            className={styles.cornerBtn}
            onClick={() => go(1)}
            aria-label="Следующий кейс"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <Link href="/kejsy" className={styles.all}>
          Все кейсы →
        </Link>
      </div>

      <div
        className={styles.carouselViewport}
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchX.current;
          const end = event.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          const delta = end - start;
          if (Math.abs(delta) < 48) return;
          go(delta < 0 ? 1 : -1);
        }}
      >
        <article key={item.slug} className={styles.carouselSlide}>
          <Link href={`/kejsy/${item.slug}`} className={styles.caseItem}>
            <div className={styles.shot}>
              <Image
                src={item.screenshot}
                alt={`Скриншот ${item.urlLabel}`}
                width={1280}
                height={800}
                sizes="(max-width: 900px) 100vw, 55vw"
                priority={index === 0}
              />
            </div>
            <div className={styles.caseCard}>
              <p className={styles.caseEyebrow}>{item.niche}</p>
              <p className={styles.caseTitle}>{item.headline}</p>
              <p className={styles.caseText}>{item.summary}</p>
              <span className={styles.caseMore}>Открыть кейс →</span>
            </div>
          </Link>
        </article>
      </div>

      <div className={styles.carouselDots} role="tablist" aria-label="Выбор кейса">
        {CASES.map((caseItem, i) => (
          <button
            key={caseItem.slug}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${caseItem.title}, кейс ${i + 1} из ${total}`}
            className={i === index ? styles.dotActive : styles.dot}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
