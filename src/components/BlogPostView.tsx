import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { PageIntro } from "@/components/PageIntro";
import { PageJsonLd } from "@/components/PageJsonLd";
import { RelatedLinks } from "@/components/RelatedLinks";
import type { BlogPost } from "@/content/blog";
import { buildArticleJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/seo-pages";

export function BlogPostView({
  post,
  related,
}: {
  post: BlogPost;
  related: { href: string; title: string; text: string }[];
}) {
  const url = absoluteUrl(`/blog/${post.slug}`);

  return (
    <>
      <PageJsonLd
        data={buildArticleJsonLd({
          headline: post.title,
          description: post.description,
          url,
          datePublished: post.date,
        })}
      />
      <PageIntro
        eyebrow="Блог"
        title={post.title}
        lead={post.description}
        crumbs={[
          { href: "/", label: "Главная" },
          { href: "/blog", label: "Блог" },
          { label: post.title },
        ]}
      />
      <ContentProse>
        {post.sections.map((section) => (
          <ProseBlock key={section.heading} title={section.heading}>
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {section.bullets ? (
              <ul>
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
          </ProseBlock>
        ))}
      </ContentProse>
      <RelatedLinks items={related} />
      <LeadForm />
    </>
  );
}
