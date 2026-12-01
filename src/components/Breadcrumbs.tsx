import Link from "next/link";
import { absoluteUrl } from "@/lib/seo-pages";
import styles from "./Breadcrumbs.module.css";

export type Crumb = { href?: string; label: string };

export function Breadcrumbs({
  items,
  embedded = false,
}: {
  items: Crumb[];
  embedded?: boolean;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };

  return (
    <>
      <nav
        className={embedded ? styles.navEmbedded : styles.nav}
        aria-label="Хлебные крошки"
      >
        <ol className={styles.list}>
          {items.map((item) => (
            <li key={`${item.label}-${item.href ?? "current"}`}>
              {item.href ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span className={styles.current}>{item.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
