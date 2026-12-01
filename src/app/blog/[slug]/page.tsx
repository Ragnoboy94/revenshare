import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/BlogPostView";
import { MarketingShell } from "@/components/MarketingShell";
import { BLOG_POSTS, getBlogPost } from "@/content/blog";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

const SEO_BY_SLUG: Record<string, (typeof PAGE_SEO)[keyof typeof PAGE_SEO]> = {
  "chto-takoe-revenue-share-sajt": PAGE_SEO.blogRevenue,
  "kak-schitayutsya-zayavki-s-sajta": PAGE_SEO.blogLeads,
  "vykup-sajta-ili-procent": PAGE_SEO.blogBuyout,
  "demostend-do-dogovora": PAGE_SEO.blogDemo,
};

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seo = SEO_BY_SLUG[slug];
  if (!seo) return {};
  return pageMetadata(seo);
}

export default async function BlogPostRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter((p) => p.slug !== slug)
    .slice(0, 3)
    .map((p) => ({
      href: `/blog/${p.slug}`,
      title: p.title,
      text: p.description,
    }));

  return (
    <MarketingShell>
      <main id="main">
        <BlogPostView post={post} related={related} />
      </main>
    </MarketingShell>
  );
}
