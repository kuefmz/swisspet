"use client";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "./Icons";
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
    const targets = [...document.querySelectorAll("footer, form, .planner")];
    const intersections = new Map<Element, boolean>();
    const update = () => {
      const left = Math.max(0, innerWidth - 312),
        top = innerHeight - 90;
      const obstructs = [
        ...document.querySelectorAll(
          "a:not(.whatsapp-floating),button,input,select,textarea,summary",
        ),
      ].some((control) => {
        const r = control.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          r.bottom > top &&
          r.top < innerHeight &&
          r.right > left &&
          r.left < innerWidth
        );
      });
      setVisible(
        intersections.size === targets.length &&
          ![...intersections.values()].some(Boolean) &&
          !obstructs,
      );
    };
    let frame = 0;
    const onMove = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", onMove, { passive: true });
    addEventListener("resize", onMove);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          intersections.set(entry.target, entry.isIntersecting);
        update();
      },
      { rootMargin: "0px 0px 100px 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      removeEventListener("scroll", onMove);
      removeEventListener("resize", onMove);
      cancelAnimationFrame(frame);
    };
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
      <WhatsAppIcon />
      {label}
    </a>
  );
}
