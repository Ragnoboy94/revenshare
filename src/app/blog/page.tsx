import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { BLOG_POSTS } from "@/content/blog";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";
import styles from "./blog.module.css";

export const metadata: Metadata = pageMetadata(PAGE_SEO.blog);

export default function BlogIndexPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Материалы"
          title="Блог RevenShare"
          lead="Короткие разборы модели: revenue share, заявки с сайта, выкуп и демостенд."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Блог" },
          ]}
        />
        <section className={styles.section}>
          <div className={styles.inner}>
            <ul className={styles.list}>
              {BLOG_POSTS.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className={styles.card}>
                    <time dateTime={post.date}>{post.date}</time>
                    <h2>{post.title}</h2>
                    <p>{post.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <RelatedLinks
          items={[
            {
              href: "/razrabotka-sajta-bez-predoplaty",
              title: "Без предоплаты",
              text: "Pillar-страница модели.",
            },
            {
              href: "/faq",
              title: "FAQ",
              text: "Быстрые ответы.",
            },
            {
              href: "/usloviya",
              title: "Условия",
              text: "Цифры оффера.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}
