import { editorialFont } from "@/lib/fonts";
import GoogleTagManager from "@/components/GoogleTagManager";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={editorialFont.variable}>
      <body>
        {children}
        <GoogleTagManager />
      </body>
    </html>
  );
}
