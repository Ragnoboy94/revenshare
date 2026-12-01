import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { CASES } from "@/content/cases";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";
import styles from "./cases.module.css";

export const metadata: Metadata = pageMetadata(PAGE_SEO.cases);

export default function CasesPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Примеры"
          title="Кейсы"
          lead="Публичные примеры сайтов и продуктовых витрин — от канала заявок до B2B-оффера."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Кейсы" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/komu-podhodit", label: "Кому подходит" },
          ]}
        />
        <section className={styles.section}>
          <div className={styles.inner}>
            <ul className={styles.list}>
              {CASES.map((item) => (
                <li key={item.slug}>
                  <Link href={`/kejsy/${item.slug}`} className={styles.card}>
                    <div className={styles.shot}>
                      <Image
                        src={item.screenshot}
                        alt={`Скриншот ${item.urlLabel}`}
                        width={1280}
                        height={720}
                        sizes="(max-width: 900px) 100vw, 55vw"
                      />
                    </div>
                    <div className={styles.body}>
                      <p className={styles.eyebrow}>{item.niche}</p>
                      <h2>{item.title}</h2>
                      <p>{item.summary}</p>
                      <span className={styles.more}>Открыть кейс →</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <RelatedLinks
          items={[
            {
              href: "/kak-rabotaet",
              title: "Как работает",
              text: "Процесс для нового проекта.",
            },
            {
              href: "/komu-podhodit",
              title: "Кому подходит",
              text: "Фильтр до старта.",
            },
            {
              href: "/dlya/medicina",
              title: "Для медицины",
              text: "Рядом с кейсом FlowExpert.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}
