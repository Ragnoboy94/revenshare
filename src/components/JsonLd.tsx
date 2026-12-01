import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/jsonld";

/** Schema.org: Organization + WebSite. FAQPage — только на /faq. */
export function JsonLd() {
  const organization = buildOrganizationJsonLd();
  const website = buildWebsiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}
