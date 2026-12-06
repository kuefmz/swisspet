import Script from "next/script";
import configuration from "@/content/business.json";
import { tagManagerBootstrap } from "@/lib/tag-manager";

export default function GoogleTagManager() {
  const bootstrap = tagManagerBootstrap(configuration.googleTagManagerId);
  if (!bootstrap) return null;
  return (
    <Script id="swiss-pet-google-tag-manager" strategy="afterInteractive">
      {bootstrap}
    </Script>
  );
}
