import type { Metadata } from "next";
import Link from "next/link";
import { FitAudience } from "@/components/FitAudience";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { NICHE_TEASERS } from "@/lib/site-nav";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";
import styles from "@/components/HomeTeasers.module.css";

export const metadata: Metadata = pageMetadata(PAGE_SEO.fit);

export default function FitPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Отбор"
          title="Кому подходит модель"
          lead="Берём проекты, где сайт реально приводит заявки — не «сдачу макета». Ниже фильтр и страницы по направлениям."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Кому подходит" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/dlya/uslugi", label: "Направления" },
          ]}
        />
        <FitAudience showHeader={false} id="" />
        <section className={`${styles.section} ${styles.alt}`} aria-labelledby="fit-niches-title">
          <div className={styles.inner}>
            <div className={styles.head}>
              <div>
                <p className={styles.eyebrow}>Направления</p>
                <h2 id="fit-niches-title">Отдельные страницы под отрасль</h2>
              </div>
            </div>
            <ul className={styles.nicheGrid}>
              {NICHE_TEASERS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.nicheCard}>
                    <p className={styles.nicheTitle}>{item.title}</p>
                    <p className={styles.nicheText}>{item.text}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <RelatedLinks
          items={[
            {
              href: "/sravnenie",
              title: "Сравнение",
              text: "Студия или RevenShare.",
            },
            {
              href: "/usloviya",
              title: "Условия",
              text: "Процент, хостинг, выкуп.",
            },
            {
              href: "/faq",
              title: "FAQ",
              text: "Частые сомнения.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}
