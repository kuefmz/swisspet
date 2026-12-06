import { Arrow, Leaf } from "@/components/Icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  content,
  locales,
  pageIds,
  isLocale,
  resolvePage,
  pathFor,
  origin,
  alternates,
  legalIds,
  sourcesFor,
  type Locale,
  type PageId,
} from "@/lib/site";
import { business, enquiriesReady } from "@/lib/business";
import { Header, Footer, WhatsApp, Call } from "@/components/Site";
import Nature from "@/components/Nature";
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
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    openGraph: {
      title: p.title,
      description: p.description,
      url: origin + pathFor(l, id),
      locale: `${l}_CH`,
      alternateLocale: locales.filter((x) => x !== l).map((x) => `${x}_CH`),
      type: id === "home" ? "website" : "article",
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
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    });
  if (!["home", "about", "contact", ...legalIds].includes(id))
    graph.push({
      "@type": "Article",
      headline: p.title,
      description: p.description,
      inLanguage: `${l}-CH`,
      mainEntityOfPage: url,
      dateModified: p.reviewed,
      citation: sourcesFor(id).map((s) => s.url),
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
function Home({ l }: { l: Locale }) {
  const c = content[l],
    u = c.ui;
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> {u.independent}
          </p>
          <h1>{u.hero}</h1>
          <p className="lead">{u.intro}</p>
          <div className="actions">
            <a className="button" href={pathFor(l, "contact")}>
              {u.contact}
              <span aria-hidden="true">
                <Arrow />
              </span>
            </a>
            <WhatsApp locale={l} />
          </div>
          <p className="quiet">{u.noBooking}</p>
        </div>
        <div className="hero-art">
          <Nature />
          <span className="art-caption" aria-hidden="true">
            SWISS PET CREMATION
          </span>
        </div>
      </section>
      <div className="role-strip">
        <span aria-hidden="true">
          <Leaf />
        </span>
        <p>{u.role}</p>
      </div>
      <section className="section">
        <p className="eyebrow">01 · {u.guides}</p>
        <div className="section-head">
          <h2>{u.options}</h2>
          <p>{u.optionsIntro}</p>
        </div>
        <div className="option-grid">
          {c.pages.types.sections.slice(0, 2).map((s, i) => (
            <article className="option-card" key={s.heading}>
              <span className="card-icon" aria-hidden="true">
                {i === 0 ? "◯" : "◌"}
              </span>
              <h3>{s.heading}</h3>
              <p>{s.body}</p>
              <a className="text-link" href={pathFor(l, "types")}>
                {u.more}
                <span aria-hidden="true">
                  <Arrow />
                </span>
              </a>
            </article>
          ))}
        </div>
        <div className="animal-links">
          {(["dog", "cat", "overview"] as PageId[]).map((id) => (
            <a key={id} href={pathFor(l, id)}>
              {c.pages[id].title}
              <span aria-hidden="true">
                <Arrow />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="process-section section">
        <p className="eyebrow">02 · {c.pages.process.title}</p>
        <h2>{u.steps}</h2>
        <div className="steps">
          {c.pages.process.sections.map((s, i) => (
            <article key={s.heading}>
              <span className="step-number">0{i + 1}</span>
              <h3>{s.heading.slice(3)}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
        <a className="text-link" href={pathFor(l, "process")}>
          {u.more} <Arrow />
        </a>
      </section>
      <section className="section cost-section">
        <div className="cost-motif" aria-hidden="true">
          <span>
            <Leaf />
          </span>
        </div>
        <div>
          <p className="eyebrow">03 · {c.pages.costs.title}</p>
          <h2>{u.costTitle}</h2>
          <p>{u.costIntro}</p>
          <a className="text-link" href={pathFor(l, "costs")}>
            {u.more} <Arrow />
          </a>
        </div>
      </section>
      <section className="section faq-section">
        <div>
          <p className="eyebrow">04 · {c.pages.faq.title}</p>
          <h2>{u.faqTitle}</h2>
          <a className="text-link" href={pathFor(l, "faq")}>
            {u.more} <Arrow />
          </a>
        </div>
        <div>
          {c.pages.faq.sections.slice(0, 4).map((s) => (
            <details key={s.heading}>
              <summary>{s.heading}</summary>
              <p>{s.body}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="contact-band">
        <p className="eyebrow">Swiss Pet Cremation</p>
        <h2>{u.contact}</h2>
        <p>{enquiriesReady() ? u.noBooking : u.unavailable}</p>
        <a className="button ivory" href={pathFor(l, "contact")}>
          {u.contact} <Arrow />
        </a>
      </section>
    </>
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
      {process.env.ANALYTICS_ENABLED === "true" &&
        process.env.ANALYTICS_COLLECTOR_URL && (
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
                <span>{p.title}</span>
              </nav>
              <p className="eyebrow">{u.independent}</p>
              <h1>{p.title}</h1>
              <p className="lead">{p.description}</p>
            </div>
            <div className="article-grid">
              <article className="article-body">
                {legalIds.includes(id) && <p className="notice">{u.draft}</p>}
                {p.sections.map((s, i) => (
                  <section key={s.heading} id={`section-${i}`}>
                    <h2>{s.heading}</h2>
                    <p>{s.body}</p>
                  </section>
                ))}
                {id === "contact" && (
                  <div className="enquiry-panel">
                    {enquiriesReady() ? (
                      <EnquiryForm locale={l} ui={u} />
                    ) : (
                      <p className="notice">{u.unavailable}</p>
                    )}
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
