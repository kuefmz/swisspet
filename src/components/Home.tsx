import Image from "next/image";
import { Arrow } from "./Icons";
import { Call, WhatsApp } from "./Site";
import { content, pathFor, type Locale } from "@/lib/site";
export default function Home({ l }: { l: Locale }) {
  const c = content[l],
    u = c.ui;
  return (
    <>
      <section className="personal-hero">
        <div className="personal-copy">
          <p className="eyebrow">{u.eyebrow}</p>
          <h1>
            {u.hero.split("\n").map((line, i) => (
              <span key={line} className={i ? "hero-emphasis" : undefined}>
                {line}
              </span>
            ))}
          </h1>
          <p className="lead">{u.intro}</p>
          <div className="actions">
            <a className="button" href={pathFor(l, "contact")}>
              {u.contact}
              <Arrow />
            </a>
            <WhatsApp locale={l} />
          </div>
          <div className="hero-call">
            <Call locale={l} />
            <p>{u.note}</p>
          </div>
        </div>
        <figure className="portrait">
          <Image
            src="/images/dog.webp"
            width={1100}
            height={1764}
            sizes="(max-width: 760px) 100vw, 48vw"
            preload
            alt={u.dogAlt}
          />
        </figure>
      </section>
      <section className="start-here section" aria-labelledby="start-title">
        <h2 id="start-title">{u.quickTitle}</h2>
        <nav aria-label={u.quickTitle}>
          {(
            [
              ["firstSteps", u.quickFirst],
              ["types", u.quickOptions],
              ["contact", u.quickContact],
            ] as const
          ).map(([id, label], i) => (
            <a href={pathFor(l, id)} key={id}>
              <span className="start-index" aria-hidden="true">
                0{i + 1}
              </span>
              <span>{label}</span>
              <Arrow />
            </a>
          ))}
        </nav>
      </section>
      <section className="first-steps section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{c.pages.firstSteps.title}</p>
            <h2>{u.firstTitle}</h2>
          </div>
          <div>
            <p>{c.pages.firstSteps.description}</p>
            <a className="text-link" href={pathFor(l, "firstSteps")}>
              {u.firstLink}
              <Arrow />
            </a>
          </div>
        </div>
        <ol className="first-list">
          {c.pages.firstSteps.sections.slice(0, 3).map((s, i) => (
            <li key={s.heading}>
              <span aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{s.heading}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="choices-section section">
        <div className="section-head">
          <h2>{u.options}</h2>
          <p>{u.optionsIntro}</p>
        </div>
        <div className="personal-options">
          {c.pages.types.sections.slice(0, 2).map((s, i) => (
            <article key={s.heading}>
              <p className="option-number" aria-hidden="true">
                0{i + 1}
              </p>
              <h3>{s.heading}</h3>
              <p className="choice-tag">
                {i === 0 ? u.ashesTag : u.communalTag}
              </p>
              <p>{s.body}</p>
              <a href={pathFor(l, "types")} className="text-link">
                {u.more}
                <Arrow />
              </a>
            </article>
          ))}
          <article>
            <p className="option-number" aria-hidden="true">
              03
            </p>
            <h3>{u.remembrance}</h3>
            <p className="choice-tag">{u.keepsakeTag}</p>
            <p>{u.remembranceBody}</p>
            <a href={pathFor(l, "urns")} className="text-link">
              {u.rememberLink}
              <Arrow />
            </a>
          </article>
        </div>
        <nav className="animal-links" aria-label={u.guides}>
          {(["dog", "cat", "transport"] as const).map((id) => (
            <a href={pathFor(l, id)} key={id}>
              {c.pages[id].title}
              <Arrow />
            </a>
          ))}
        </nav>
      </section>
      <section className="memory-section section">
        <figure>
          <Image
            src="/images/cat.webp"
            width={900}
            height={619}
            sizes="(max-width:760px) 100vw, 45vw"
            alt={u.catAlt}
          />
        </figure>
        <div>
          <p className="eyebrow">Swiss Pet Cremation</p>
          <h2>{u.rememberTitle}</h2>
          <p>{u.rememberBody}</p>
          <a className="text-link" href={pathFor(l, "urns")}>
            {u.rememberLink}
            <Arrow />
          </a>
        </div>
      </section>
      <section className="human-contact section">
        <div>
          <p className="eyebrow">Swiss Pet Cremation</p>
          <h2>{u.aboutHelpTitle}</h2>
          <p>{u.aboutHelpBody}</p>
          <p className="human-note">{u.aboutHelpNote}</p>
        </div>
        <div className="direct-contact">
          <p>{u.contact}</p>
          <Call locale={l} />
          <WhatsApp locale={l} />
          <span>{u.noBooking}</span>
        </div>
      </section>
      <section className="personal-cost section">
        <div>
          <p className="eyebrow">{c.pages.costs.title}</p>
          <h2>{u.costTitle}</h2>
        </div>
        <div>
          <p>{u.costIntro}</p>
          <a className="text-link" href={pathFor(l, "costs")}>
            {u.more}
            <Arrow />
          </a>
        </div>
      </section>
      <section className="section faq-section">
        <div>
          <p className="eyebrow">{c.pages.faq.title}</p>
          <h2>{u.faqTitle}</h2>
          <a className="text-link" href={pathFor(l, "faq")}>
            {u.more}
            <Arrow />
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
      <section className="personal-contact" id="contact">
        <div className="contact-inner">
          <p className="eyebrow">Swiss Pet Cremation</p>
          <h2>{u.contactTitle}</h2>
          <p>{u.contactBody}</p>
          <div className="actions">
            <WhatsApp locale={l} />
            <Call locale={l} />
            <a className="text-link" href={pathFor(l, "contact")}>
              {u.contact}
              <Arrow />
            </a>
          </div>
          <p className="contact-role">{u.role}</p>
        </div>
      </section>
    </>
  );
}
