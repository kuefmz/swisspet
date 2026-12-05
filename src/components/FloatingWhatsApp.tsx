"use client";
import { useEffect, useState } from "react";
import { Arrow } from "./Icons";
// Keep the shortcut out of the way whenever form or footer controls are visible.
export default function FloatingWhatsApp({
  href,
  label,
  accessibleLabel,
}: {
  href: string;
  label: string;
  accessibleLabel: string;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const targets = [...document.querySelectorAll("footer, form")];
    const intersections = new Map<Element, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          intersections.set(entry.target, entry.isIntersecting);
        setVisible(
          intersections.size === targets.length &&
            ![...intersections.values()].some(Boolean),
        );
      },
      { rootMargin: "0px 0px 100px 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return (
    <a
      className="whatsapp-floating"
      href={href}
      aria-label={accessibleLabel}
      hidden={!visible}
      data-event="whatsapp_click"
      rel="noopener noreferrer"
    >
      {label}
      <Arrow />
    </a>
  );
}
