import { editorialFont } from "@/lib/fonts";
import GoogleTagManager from "@/components/GoogleTagManager";
import { isLocale, locales } from "@/lib/site";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={editorialFont.variable}>
      <body>
        {children}
        <GoogleTagManager locale={locale} />
      </body>
    </html>
  );
}
