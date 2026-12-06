import Home from "@/components/Home";
import { Header, Footer, WhatsApp } from "@/components/Site";
import { origin, alternates } from "@/lib/site";
export const metadata = {
  title: "Swiss Pet Cremation | A thoughtful goodbye in Switzerland",
  description:
    "When your pet dies, find clear first steps, cremation choices and ways to remember. Independent information in Deutsch, Français, Italiano and English.",
  alternates: { ...alternates("en", "home"), canonical: origin + "/" },
  openGraph: {
    title: "Swiss Pet Cremation | A thoughtful goodbye in Switzerland",
    description:
      "First steps, cremation choices and ways to remember a beloved animal. Independent information for Switzerland.",
    url: origin + "/",
    siteName: "Swiss Pet Cremation",
    locale: "en_CH",
    alternateLocale: ["de_CH", "fr_CH", "it_CH"],
    type: "website",
    images: [
      {
        url: origin + "/og/en.png",
        width: 1200,
        height: 630,
        alt: "Swiss Pet Cremation — information for a difficult goodbye",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swiss Pet Cremation",
    description: "First steps after a pet dies in Switzerland.",
    images: [origin + "/og/en.png"],
  },
};
export default function Page() {
  return (
    <>
      <Header locale="en" id="home" />
      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": origin + "/#website",
              name: "Swiss Pet Cremation",
              url: origin + "/",
              inLanguage: ["de-CH", "fr-CH", "it-CH", "en-CH"],
            }),
          }}
        />
        <Home l="en" root />
      </main>
      <Footer locale="en" />
      <WhatsApp locale="en" floating />
    </>
  );
}
