import routes from "@/content/routes.json";
export const locales = ["de", "fr", "it", "en"] as const;
export type Locale = (typeof locales)[number];
export type PageId = keyof typeof routes.en;
export const blogPosts = [
  "blogCall",
  "blogQuote",
  "blogIdentity",
  "blogMemory",
  "blogHandover",
] as const satisfies readonly PageId[];
export const pageIds = Object.keys(routes.en) as PageId[];
export const languages = {
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  en: "English",
};
export const origin = "https://swisspetcremation.ch";
export const legalIds: PageId[] = ["privacy", "legal", "terms"];
export const indexablePageIds = pageIds.filter((id) => !legalIds.includes(id));
export const isLocale = (s: string): s is Locale =>
  locales.includes(s as Locale);
export const pathFor = (l: Locale, id: PageId) =>
  `/${l}/${routes[l][id] ? routes[l][id] + "/" : ""}`;
export const resolvePage = (l: Locale, slug: string) =>
  pageIds.find((id) => routes[l][id] === slug);
export const alternates = (
  l: Locale,
  id: PageId,
): { canonical: string; languages: Record<string, string> } => ({
  canonical: origin + pathFor(l, id),
  languages: {
    ...Object.fromEntries(
      locales.map((x) => [`${x}-CH`, origin + pathFor(x, id)]),
    ),
    "x-default": id === "home" ? origin + "/" : origin + pathFor("en", id),
  },
});
