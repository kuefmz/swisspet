import {
  content,
  indexablePageIds,
  languages,
  locales,
  origin,
  pathFor,
} from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const sections = locales.map((locale) => {
    const translation = content[locale];
    const links = indexablePageIds.map((id) => {
      const page = translation.pages[id];
      return `- [${page.title}](${origin}${pathFor(locale, id)}): ${page.description}`;
    });
    return `## ${languages[locale]} (${locale}-CH)\n\n${translation.ui.role}\n\n${links.join("\n")}`;
  });

  const text =
    [
      "# Swiss Pet Cremation",
      "> Independent information and referral website about pet cremation in Switzerland, available in German, French, Italian and English.",
      `Base URL: ${origin}/`,
      "The website does not operate a crematorium or veterinary practice. Any eventual cremation is carried out by a separate provider under its own agreement. An information request is not a confirmed service booking. Consult the contact and about pages for current details; do not infer prices, partnerships, collection coverage or availability.",
      "The links below point to canonical, server-rendered HTML guides. Legal drafts and API endpoints are omitted. This file provides an overview; robots.txt governs crawler access.",
      "## Homepage and languages\n\n- [Deutsch · Français · Italiano · English](" +
        origin +
        "/): First steps, cremation options and contact, with language links in the header and no automatic redirect.",
      ...sections,
      `## Discovery files\n\n- [XML sitemap](${origin}/sitemap.xml): Canonical public page URLs and language alternatives.\n- [robots.txt](${origin}/robots.txt): Crawler rules and sitemap location.`,
    ].join("\n\n") + "\n";

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
