import { WhatsApp } from "@/components/Site";
import { Arrow, Leaf } from "@/components/Icons";
import {
  content,
  locales,
  languages,
  origin,
  alternates,
  pathFor,
} from "@/lib/site";
export const metadata = {
  title: "Swiss Pet Cremation | Deutsch · Français · Italiano · English",
  description:
    "Independent information about pet cremation in Switzerland. Unabhängige Informationen. Informations indépendantes. Informazioni indipendenti.",
  alternates: { ...alternates("en", "home"), canonical: origin + "/" },
};
export default function Page() {
  return (
    <>
      <main className="intro-page">
        <a className="brand" href="/">
          Swiss Pet Cremation
          <span className="brand-leaf" aria-hidden="true">
            <Leaf />
          </span>
        </a>
        <p className="eyebrow">SCHWEIZ · SUISSE · SVIZZERA · SWITZERLAND</p>
        <h1>Swiss Pet Cremation</h1>
        <p className="intro-lead">Information & orientation</p>
        <div className="language-cards">
          {locales.map((l) => (
            <a lang={l} href={pathFor(l, "home")} key={l}>
              <span className="eyebrow">{languages[l]}</span>
              <h2>{content[l].ui.hero}</h2>
              <p>{content[l].ui.independent}</p>
              <span aria-hidden="true">
                <Arrow />
              </span>
            </a>
          ))}
        </div>
      </main>
      <footer>
        <nav aria-label="Privacy / Datenschutz / Confidentialité / Privacy">
          {locales.map((l) => (
            <a lang={l} key={l} href={pathFor(l, "privacy")}>
              {content[l].pages.privacy.title}
            </a>
          ))}
        </nav>
      </footer>
      <WhatsApp locale="en" floating />
    </>
  );
}
