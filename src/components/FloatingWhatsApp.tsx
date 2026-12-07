import { WhatsAppIcon } from "./Icons";

export default function FloatingWhatsApp({
  href,
  label,
  accessibleLabel,
}: {
  href: string;
  label: string;
  accessibleLabel: string;
}) {
  return (
    <a
      className="whatsapp-floating"
      href={href}
      aria-label={accessibleLabel}
      data-event="whatsapp_click"
      rel="noopener noreferrer"
    >
      <WhatsAppIcon />
      <span>{label}</span>
    </a>
  );
}
