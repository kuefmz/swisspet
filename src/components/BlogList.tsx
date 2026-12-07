import { content, pathFor, blogPosts, type Locale } from "@/lib/site";
import { Arrow } from "./Icons";
export default function BlogList({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const u = content[locale].ui;
  const posts = compact ? blogPosts.slice(0, 3) : blogPosts;
  return (
    <section
      className={compact ? "journal section" : "journal"}
      aria-labelledby="journal-title"
    >
      <div className="journal-heading">
        <h2 id="journal-title">{u.blogLabel}</h2>
        {compact && (
          <a className="text-link" href={pathFor(locale, "blog")}>
            {u.blogMore}
            <Arrow />
          </a>
        )}
      </div>
      <ol className="journal-list">
        {posts.map((id, i) => (
          <li key={id}>
            <a href={pathFor(locale, id)}>
              <span className="journal-index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{content[locale].pages[id].title}</h3>
                {!compact && <p>{content[locale].pages[id].description}</p>}
              </div>
              <Arrow />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
