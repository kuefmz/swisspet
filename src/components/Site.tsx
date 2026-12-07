import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { Arrow, Leaf } from "@/components/Icons";
import {
  content,
  locales,
  languages,
  pathFor,
  whatsappUrl,
  type Locale,
  type PageId,
  pageIds,
  legalIds,
  blogPosts,
} from "@/lib/site";
import { business } from "@/lib/business";
export function Header({ locale: l, id }: { locale: Locale; id: PageId }) {
  const u = content[l].ui;
  return (
    <>
      <a className="skip" href="#main">
        {u.skip}
      </a>
      <header>
        <div className="topbar">
          <a className="brand" href={pathFor(l, "home")}>
            <span className="brand-leaf" aria-hidden="true">
              <Leaf />
            </span>
            Swiss Pet
            <br />
            Cremation
          </a>
          <nav aria-label={u.guides}>
            <a href={pathFor(l, "firstSteps")}>{u.firstLink}</a>
            <a href={pathFor(l, "costs")}>{content[l].pages.costs.title}</a>
            <a href={pathFor(l, "blog")}>{u.blogLabel}</a>
            <a href={pathFor(l, "about")}>{content[l].pages.about.title}</a>
          </nav>
          <a
            className="header-phone"
            href={`tel:${business.phone}`}
            data-event="click_to_call"
          >
            {u.call}{" "}
            <span>
              {business.phone.replace(
                /^\+41(\d{2})(\d{3})(\d{2})(\d{2})$/,
                "+41 $1 $2 $3 $4",
              )}
            </span>
          </a>
          <a
            className="button small"
            href={id === "home" ? "#quote" : pathFor(l, "contact")}
          >
            {id === "home" ? u.quoteTitle : u.contact}
            <span aria-hidden="true">
              <Arrow />
            </span>
          </a>
        </div>
        <nav className="languages" aria-label={u.language}>
          {locales.map((x, i) => (
            <span key={x}>
              {i > 0 && <span aria-hidden="true"> | </span>}
              <a
                href={pathFor(x, id)}
                lang={x}
                hrefLang={`${x}-CH`}
                aria-current={l === x ? "page" : undefined}
                data-event="language_change"
                data-language={x}
              >
                {languages[x]}
              </a>
            </span>
          ))}
        </nav>
      </header>
    </>
  );
}
export function WhatsApp({
  locale: l,
  floating = false,
}: {
  locale: Locale;
  floating?: boolean;
}) {
  const url = whatsappUrl(business.whatsapp, l);
  if (!url) return null;
  if (floating)
    return (
      <FloatingWhatsApp
        href={url}
        label={content[l].ui.whatsapp}
        accessibleLabel={content[l].ui.whatsappFloat}
      />
    );
  return (
    <a
      className={floating ? "whatsapp-floating" : "button secondary"}
      href={url}
      aria-label={
        floating ? content[l].ui.whatsappFloat : content[l].ui.whatsapp
      }
      data-event="whatsapp_click"
      rel="noopener noreferrer"
    >
      {content[l].ui.whatsapp}
      <span aria-hidden="true">
        <Arrow />
      </span>
    </a>
  );
}
export function Call({ locale: l }: { locale: Locale }) {
  if (!/^\+[1-9]\d{7,14}$/.test(business.phone)) return null;
  return (
    <a
      className="button secondary"
      data-event="click_to_call"
      href={`tel:${business.phone}`}
    >
      {content[l].ui.call}{" "}
      {business.phone.replace(
        /^\+41(\d{2})(\d{3})(\d{2})(\d{2})$/,
        "+41 $1 $2 $3 $4",
      )}
    </a>
  );
}
export function Footer({ locale: l }: { locale: Locale }) {
  const c = content[l];
  return (
    <footer>
      <div className="footer-top">
        <div>
          <a className="brand" href={pathFor(l, "home")}>
            Swiss Pet Cremation{" "}
            <span aria-hidden="true">
              <Leaf />
            </span>
          </a>
          <p className="footer-line">{c.ui.footer}</p>
          <p className="role">{c.ui.role}</p>
          {business.operator && (
            <address>
              {business.operator}
              <br />
              {business.address}
              <br />
              {business.email && (
                <a href={`mailto:${business.email}`}>{business.email}</a>
              )}
            </address>
          )}
          <div className="actions">
            <Call locale={l} />
          </div>
        </div>
        <nav aria-label={c.ui.guides}>
          {pageIds
            .filter(
              (id) =>
                !["home", "contact"].includes(id) &&
                !legalIds.includes(id) &&
                !blogPosts.includes(id as (typeof blogPosts)[number]),
            )
            .map((id) => (
              <a key={id} href={pathFor(l, id)}>
                {c.pages[id].title}
              </a>
            ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© Swiss Pet Cremation</span>
        <nav aria-label={c.pages.legal.title}>
          {legalIds.map((id) => (
            <a key={id} href={pathFor(l, id)}>
              {c.pages[id].title}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
