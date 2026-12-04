import Link from "next/link";
import { CaseCarousel } from "@/components/CaseCarousel";
import { BLOG_POSTS } from "@/content/blog";
import { FAQ_TEASER_ITEMS, faqItemHref } from "@/lib/faq";
import { NICHE_TEASERS } from "@/lib/site-nav";
import styles from "./HomeTeasers.module.css";

export function HomeNicheTeaser() {
  return (
    <section className={styles.section} aria-labelledby="niches-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>Направления</p>
            <h2 id="niches-title">Для кого собираем канал заявок</h2>
            <p className={styles.sub}>Отдельные страницы под услуги, медицину, ремонт, B2B и сертификацию.</p>
          </div>
          <Link href="/komu-podhodit" className={styles.all}>
            Кому подходит →
          </Link>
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
  );
}

export function HomeCaseTeaser() {
  return (
    <section className={`${styles.section} ${styles.alt}`} aria-labelledby="home-case-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>Кейсы RevenShare</p>
            <h2 id="home-case-title">Примеры продуктов</h2>
            <p className={styles.sub}>
              Каждый кейс — отдельно: Нависерт (Navicert) для сертификации и FlowExpert
              для медицины / B2B. Листайте ‹ › или свайпайте на телефоне.
            </p>
          </div>
        </div>
        <CaseCarousel />
      </div>
    </section>
  );
}

export function HomeFaqTeaser() {
  return (
    <section className={styles.section} aria-labelledby="home-faq-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>Ответы</p>
            <h2 id="home-faq-title">Коротко по делу</h2>
            <p className={styles.sub}>
              К статье, если есть разбор, иначе — к конкретному вопросу в FAQ.
            </p>
          </div>
          <Link href="/faq" className={styles.all}>
            Все вопросы →
          </Link>
        </div>
        <ul className={styles.faqList}>
          {FAQ_TEASER_ITEMS.map((item) => (
            <li key={item.id}>
              <Link href={faqItemHref(item)} className={styles.faqItem}>
                {item.q}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeBlogTeaser() {
  const posts = BLOG_POSTS.slice(0, 3);
  return (
    <section className={`${styles.section} ${styles.alt}`} aria-labelledby="home-blog-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>Блог</p>
            <h2 id="home-blog-title">Разбор модели</h2>
            <p className={styles.sub}>Revenue share, оплаченные заказы, выкуп и демостенд — без воды.</p>
          </div>
          <Link href="/blog" className={styles.all}>
            Все статьи →
          </Link>
        </div>
        <ul className={styles.blogGrid}>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className={styles.blogCard}>
                <p className={styles.blogTitle}>{post.title}</p>
                <p className={styles.blogText}>{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
