import { Arrow, Leaf } from "@/components/Icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  content,
  locales,
  pageIds,
  blogPosts,
  isLocale,
  resolvePage,
  pathFor,
  origin,
  alternates,
  legalIds,
  sourcesFor,
  whatsappUrl,
  type Locale,
  type PageId,
} from "@/lib/site";
import { business, enquiriesReady } from "@/lib/business";
import { Header, Footer, WhatsApp, Call } from "@/components/Site";
import BlogList from "@/components/BlogList";
import Home from "@/components/Home";
import Analytics from "@/components/Analytics";
import EnquiryForm from "@/components/EnquiryForm";
type Params = { locale: string; slug?: string[] };
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    pageIds.map((id) => ({
      locale,
      slug: pathFor(locale, id).split("/").filter(Boolean).slice(1),
    })),
  );
}
async function get(params: Promise<Params>) {
  const p = await params;
  if (!isLocale(p.locale)) notFound();
  const id = resolvePage(p.locale, (p.slug || []).join("/"));
  if (!id) notFound();
  return { l: p.locale, id };
}
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { l, id } = await get(params);
  const p = content[l].pages[id];
  return {
    metadataBase: new URL(origin),
    title: `${p.title} | Swiss Pet Cremation`,
    description: p.description,
    alternates: alternates(l, id),
    robots: legalIds.includes(id)
      ? { index: false, follow: true }
      : { index: true, follow: true },
    verification: business.googleSiteVerification
      ? { google: business.googleSiteVerification }
      : undefined,
    openGraph: {
      title: p.title,
      description: p.description,
      url: origin + pathFor(l, id),
      locale: `${l}_CH`,
      alternateLocale: locales.filter((x) => x !== l).map((x) => `${x}_CH`),
      type: ["home", "blog"].includes(id) ? "website" : "article",
      siteName: "Swiss Pet Cremation",
      images: [
        {
          url: `/og/${l}.png`,
          width: 1200,
          height: 630,
          alt: content[l].ui.hero,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: p.title,
      description: p.description,
      images: [`/og/${l}.png`],
    },
  };
}
function JsonLd({ l, id }: { l: Locale; id: PageId }) {
  const p = content[l].pages[id];
  const url = origin + pathFor(l, id);
  const graph: object[] = [
    {
      "@type": "WebSite",
      "@id": origin + "/#website",
      url: origin + "/",
      name: "Swiss Pet Cremation",
      inLanguage: locales.map((x) => `${x}-CH`),
    },
  ];
  if (business.operator)
    graph.push({
      "@type": "Organization",
      "@id": origin + "/#operator",
      name: business.operator,
      url: origin + "/",
      email: business.email || undefined,
    });
  if (id !== "home")
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: content[l].ui.home,
          item: origin + pathFor(l, "home"),
        },
        ...(blogPosts.includes(id as (typeof blogPosts)[number])
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: content[l].ui.blogLabel,
                item: origin + pathFor(l, "blog"),
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: blogPosts.includes(id as (typeof blogPosts)[number])
            ? 3
            : 2,
          name: p.title,
          item: url,
        },
      ],
    });
  if (!["home", "about", "contact", "blog", ...legalIds].includes(id))
    graph.push({
      "@type": "Article",
      headline: p.title,
      description: p.description,
      inLanguage: `${l}-CH`,
      mainEntityOfPage: url,
      dateModified: p.reviewed,
      ...(blogPosts.includes(id as (typeof blogPosts)[number])
        ? {
            datePublished: "2026-12-07",
            articleSection: content[l].ui.blogLabel,
          }
        : {}),
      citation: sourcesFor(id).map((s) => s.url),
    });
  if (id === "blog")
    graph.push({
      "@type": "CollectionPage",
      name: p.title,
      url,
      hasPart: blogPosts.map((post) => ({
        "@type": "Article",
        headline: content[l].pages[post].title,
        url: origin + pathFor(l, post),
      })),
    });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export default async function Page({ params }: { params: Promise<Params> }) {
  const { l, id } = await get(params);
  const c = content[l],
    p = c.pages[id],
    u = c.ui;
  const sources = sourcesFor(id);
  return (
    <>
      <Header locale={l} id={id} />
      {business.analyticsEnabled && business.analyticsCollectorUrl && (
        <Analytics locale={l} pageId={id} />
      )}
      <main id="main">
        <JsonLd l={l} id={id} />
        {id === "home" ? (
          <Home l={l} />
        ) : (
          <>
            <div className="article-header">
              <nav className="breadcrumbs" aria-label={u.home}>
                <a href={pathFor(l, "home")}>{u.home}</a>
                <span aria-hidden="true"> / </span>
                {blogPosts.includes(id as (typeof blogPosts)[number]) && (
                  <>
                    <a href={pathFor(l, "blog")}>{u.blogLabel}</a>
                    <span aria-hidden="true"> / </span>
                  </>
                )}
                <span>{p.title}</span>
              </nav>
              <p className="eyebrow">{u.independent}</p>
              <h1>{p.title}</h1>
              <p className="lead">{p.description}</p>
            </div>
            <div className="article-grid">
              <article className="article-body">
                {legalIds.includes(id) && <p className="notice">{u.draft}</p>}
                {blogPosts.includes(id as (typeof blogPosts)[number]) && (
                  <nav className="article-toc" aria-label={u.guides}>
                    {p.sections.map((section, i) => (
                      <a key={section.heading} href={`#section-${i}`}>
                        {section.heading}
                      </a>
                    ))}
                  </nav>
                )}
                {p.sections.map((s, i) => (
                  <section key={s.heading} id={`section-${i}`}>
                    <h2>{s.heading}</h2>
                    <p>{s.body}</p>
                  </section>
                ))}
                {id === "blog" && <BlogList locale={l} />}
                {blogPosts.includes(id as (typeof blogPosts)[number]) && (
                  <p className="article-next">
                    <a href={pathFor(l, "blog")}>{u.blogMore}</a> ·{" "}
                    <a href={pathFor(l, "firstSteps")}>{u.firstLink}</a> ·{" "}
                    <a href={pathFor(l, "home") + "#quote"}>{u.quoteTitle}</a>
                  </p>
                )}
                {id === "contact" && (
                  <div className="enquiry-panel">
                    <EnquiryForm
                      locale={l}
                      ui={u}
                      enabled={
                        enquiriesReady() ||
                        Boolean(whatsappUrl(business.whatsapp, l))
                      }
                      delivery={enquiriesReady() ? "sheets" : "whatsappDraft"}
                      whatsappHref={whatsappUrl(business.whatsapp, l) || ""}
                    />
                    <div className="actions">
                      <Call locale={l} />
                      <WhatsApp locale={l} />
                    </div>
                  </div>
                )}
                {sources.length > 0 && (
                  <section className="sources">
                    <h2>{u.sources}</h2>
                    <ul>
                      {sources.map((s) => (
                        <li key={s.url}>
                          <a href={s.url} rel="noopener noreferrer">
                            {s.label} <Arrow />
                          </a>
                        </li>
                      ))}
                    </ul>
                    <p>
                      {u.reviewed}:{" "}
                      <time dateTime={p.reviewed}>
                        {new Intl.DateTimeFormat(`${l}-CH`, {
                          dateStyle: "long",
                          timeZone: "Europe/Zurich",
                        }).format(new Date(p.reviewed + "T12:00:00Z"))}
                      </time>
                    </p>
                  </section>
                )}
              </article>
              <aside>
                <span className="aside-leaf" aria-hidden="true">
                  <Leaf />
                </span>
                <h2>{u.related}</h2>
                {(
                  [
                    "blog",
                    "firstSteps",
                    "types",
                    "costs",
                    "process",
                    "transport",
                    "urns",
                    "faq",
                    "about",
                    "contact",
                  ] as PageId[]
                )
                  .filter((x) => x !== id)
                  .map((x) => (
                    <a key={x} href={pathFor(l, x)}>
                      {c.pages[x].title}
                      <span aria-hidden="true">
                        <Arrow />
                      </span>
                    </a>
                  ))}
                <p>{u.noBooking}</p>
              </aside>
            </div>
          </>
        )}
      </main>
      <Footer locale={l} />
      <WhatsApp locale={l} floating />
    </>
  );
}
