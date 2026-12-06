import GoogleTagManager from "@/components/GoogleTagManager";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <GoogleTagManager />
      </body>
    </html>
  );
}
