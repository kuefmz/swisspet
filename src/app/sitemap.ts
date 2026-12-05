import {
  locales,
  pageIds,
  legalIds,
  origin,
  pathFor,
  content,
  alternates,
} from "@/lib/site";
import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: origin + "/",
      lastModified: "2026-12-05",
      alternates: { languages: alternates("en", "home").languages },
    },
    ...locales.flatMap((l) =>
      pageIds
        .filter((id) => !legalIds.includes(id))
        .map((id) => ({
          url: origin + pathFor(l, id),
          lastModified: content[l].pages[id].reviewed,
          alternates: { languages: alternates(l, id).languages },
        })),
    ),
  ];
}
