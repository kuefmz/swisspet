import { content, pathFor, type Locale } from "@/lib/site";
import GoogleAnalytics from "./GoogleAnalytics";
import Script from "next/script";
import configuration from "@/content/business.json";
import { tagManagerBootstrap } from "@/lib/tag-manager";

export default function GoogleTagManager({
  locale = "en",
}: {
  locale?: Locale;
}) {
  if (/^G-[A-Z0-9]{6,20}$/.test(configuration.googleAnalyticsId))
    return (
      <GoogleAnalytics
        id={configuration.googleAnalyticsId}
        privacyPath={pathFor(locale, "privacy")}
        copy={
          Object.fromEntries(
            [
              "analyticsTitle",
              "analyticsNotice",
              "analyticsAccept",
              "analyticsDecline",
              "analyticsSettings",
              "privacyLink",
            ].map((key) => [
              key,
              content[locale].ui[key as keyof typeof content.en.ui],
            ]),
          ) as Pick<
            typeof content.en.ui,
            | "analyticsTitle"
            | "analyticsNotice"
            | "analyticsAccept"
            | "analyticsDecline"
            | "analyticsSettings"
            | "privacyLink"
          >
        }
      />
    );
  const bootstrap = tagManagerBootstrap(configuration.googleTagManagerId);
  if (!bootstrap) return null;
  return (
    <Script id="swiss-pet-google-tag-manager" strategy="afterInteractive">
      {bootstrap}
    </Script>
  );
}
