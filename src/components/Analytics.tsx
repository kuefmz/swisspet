"use client";
import { useEffect } from "react";
import { type Locale, type PageId } from "@/lib/site";
export default function Analytics({
  locale,
  pageId,
}: {
  locale: Locale;
  pageId: PageId;
}) {
  useEffect(() => {
    const emit = (event: string, language: Locale = locale) => {
      navigator.sendBeacon(
        "/api/events/",
        new Blob([JSON.stringify({ event, language, pageId })], {
          type: "application/json",
        }),
      );
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest?.(
        "a[data-event]",
      ) as HTMLAnchorElement | null;
      if (a?.dataset.event) emit(a.dataset.event);
    };
    const saved = () => emit("form_saved");
    document.addEventListener("click", click);
    window.addEventListener("spc:analytics", saved);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("spc:analytics", saved);
    };
  }, [locale, pageId]);
  return null;
}
