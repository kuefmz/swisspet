import GoogleTagManager from "@/components/GoogleTagManager";
export default function NotFound() {
  return (
    <html lang="en">
      <head>
        <title>Page not found · Swiss Pet Cremation</title>
      </head>
      <body>
        <main className="not-found">
          <p className="eyebrow">404 · Swiss Pet Cremation</p>
          <h1>Page not found</h1>
          <p lang="de">Seite nicht gefunden</p>
          <p lang="fr">Page introuvable</p>
          <p lang="it">Pagina non trovata</p>
          <nav aria-label="Language / Sprache / Langue / Lingua">
            <a href="/de/" lang="de">
              Deutsch
            </a>
            <a href="/fr/" lang="fr">
              Français
            </a>
            <a href="/it/" lang="it">
              Italiano
            </a>
            <a href="/en/" lang="en">
              English
            </a>
          </nav>
        </main>
        <GoogleTagManager />
      </body>
    </html>
  );
}
