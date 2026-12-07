export function Arrow() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d="M4 16 16 4M5 4h11v11" />
    </svg>
  );
}
export function Leaf() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 64"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    >
      <path d="M15 54c5-22 16-37 36-45-1 22-12 37-30 38M22 44l22-26M31 34l-2-10M36 28l10-1" />
    </svg>
  );
}

/** Original paw-and-horizon emblem; no certification or veterinary symbol. */
export function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 64"
      width="48"
      height="48"
      fill="currentColor"
    >
      <path
        d="M12 48c11-5 29-5 40 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="22" cy="22" rx="4.4" ry="6" transform="rotate(-23 22 22)" />
      <ellipse cx="32" cy="17" rx="4.4" ry="6" />
      <ellipse cx="42" cy="22" rx="4.4" ry="6" transform="rotate(23 42 22)" />
      <path d="M21 36c0-4 5-7 7-11 2-3 6-3 8 0 2 4 7 7 7 11 0 5-6 6-11 3-5 3-11 2-11-3Z" />
      <circle cx="51" cy="12" r="3" fill="#963d2e" />
    </svg>
  );
}

/** Recognisable WhatsApp glyph, rendered locally with no third-party widget. */
export function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="currentColor"
    >
      <path d="M20.52 3.48A11.9 11.9 0 0 0 12.05 0C5.47 0 .12 5.35.12 11.93c0 2.1.55 4.15 1.59 5.96L0 24l6.26-1.64a11.9 11.9 0 0 0 5.79 1.48h.01C18.64 23.84 24 18.49 24 11.91c0-3.18-1.24-6.17-3.48-8.43ZM12.05 21.82a9.88 9.88 0 0 1-5.03-1.38l-.36-.22-3.72.98.99-3.63-.24-.38a9.9 9.9 0 0 1-1.52-5.26c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7.01c0 5.47-4.45 9.89-9.96 9.89Zm5.44-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.09 4.49.71.31 1.26.49 1.69.63.71.22 1.35.19 1.86.12.57-.09 1.76-.72 2.01-1.42.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}
