import Image from "next/image";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";
import { PageIntro } from "@/components/PageIntro";
import { PageJsonLd } from "@/components/PageJsonLd";
import { RelatedLinks } from "@/components/RelatedLinks";
import type { CaseCard } from "@/content/cases";
import { buildArticleJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/seo-pages";
import styles from "@/app/kejsy/case-detail.module.css";

export function CaseDetailView({
  item,
  related,
}: {
  item: CaseCard;
  related: { href: string; title: string; text: string }[];
}) {
  const path = `/kejsy/${item.slug}`;
  const url = absoluteUrl(path);

  return (
    <>
      <PageJsonLd
        data={buildArticleJsonLd({
          headline: `Кейс ${item.title}`,
          description: item.summary,
          url,
        })}
      />
      <PageIntro
        eyebrow="Кейс"
        title={item.headline}
        lead={item.summary}
        crumbs={[
          { href: "/", label: "Главная" },
          { href: "/kejsy", label: "Кейсы" },
          { label: item.title },
        ]}
        actions={[
          { href: item.url, label: "Открыть сайт", primary: true },
          { href: "#lead", label: "Обсудить похожий проект" },
        ]}
      />
      <section className={styles.section}>
        <div className={styles.inner}>
          <a
            className={styles.shotLink}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className={styles.shot}
              src={item.screenshot}
              alt={`Скриншот главной ${item.urlLabel}`}
              width={1280}
              height={720}
              sizes="100vw"
              priority
            />
          </a>

          <div className={styles.grid}>
            <article className={styles.card}>
              <h2>Задача</h2>
              <p>{item.task}</p>
            </article>
            <article className={styles.card}>
              <h2>Решение</h2>
              <p>{item.solution}</p>
            </article>
            <article className={styles.card}>
              <h2>Результат</h2>
              <p>{item.result}</p>
            </article>
          </div>

          <dl className={styles.meta}>
            <div>
              <dt>Направление</dt>
              <dd>{item.direction}</dd>
            </div>
            <div>
              <dt>Реализовано</dt>
              <dd>{item.delivered}</dd>
            </div>
            <div>
              <dt>Сайт</dt>
              <dd>
                <Link href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.urlLabel}
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <RelatedLinks items={related} />
      <LeadForm />
    </>
  );
}
