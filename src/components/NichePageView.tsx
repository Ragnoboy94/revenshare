import Image from "next/image";
import Link from "next/link";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { PageIntro } from "@/components/PageIntro";
import { PageJsonLd } from "@/components/PageJsonLd";
import { RelatedLinks } from "@/components/RelatedLinks";
import type { NichePage } from "@/content/niches";
import { buildServiceJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/seo-pages";
import styles from "./NichePageView.module.css";

export function NichePageView({ niche }: { niche: NichePage }) {
  const url = absoluteUrl(`/dlya/${niche.slug}`);

  return (
    <>
      <PageJsonLd
        data={buildServiceJsonLd({
          name: niche.title,
          description: niche.lead,
          url,
        })}
      />
      <PageIntro
        eyebrow={niche.eyebrow}
        title={niche.title}
        lead={niche.lead}
        crumbs={[
          { href: "/", label: "Главная" },
          { href: "/komu-podhodit", label: "Кому подходит" },
          { label: niche.eyebrow },
        ]}
        actions={[
          { href: "#lead", label: "Обсудить проект", primary: true },
          { href: "/usloviya", label: "Условия RevenShare" },
        ]}
      />
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h2>С чем сталкиваются</h2>
              <ul>
                {niche.pains.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className={`${styles.card} ${styles.ok}`}>
              <h2>Почему RevenShare заходит</h2>
              <ul>
                {niche.why.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className={styles.card}>
              <h2>Когда лучше не брать</h2>
              <ul>
                {niche.antiFit.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <ContentProse>
        {niche.sections.map((section) => (
          <ProseBlock key={section.heading} title={section.heading}>
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </ProseBlock>
        ))}
      </ContentProse>

      {niche.example ? (
        <section className={styles.exampleSection} aria-labelledby={`example-${niche.slug}`}>
          <div className={styles.inner}>
            <Link href={niche.example.href} className={styles.example}>
              <div className={styles.exampleShot}>
                <Image
                  src={niche.example.screenshot}
                  alt={`Скриншот ${niche.example.urlLabel}`}
                  width={1280}
                  height={720}
                  sizes="(max-width: 900px) 100vw, 55vw"
                />
              </div>
              <div className={styles.exampleBody}>
                <p className={styles.exampleEyebrow}>{niche.example.eyebrow}</p>
                <h2 id={`example-${niche.slug}`}>{niche.example.title}</h2>
                <p>{niche.example.text}</p>
                <span className={styles.exampleMore}>Открыть кейс →</span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      <RelatedLinks items={niche.related} />
      <LeadForm />
    </>
  );
}
