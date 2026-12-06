import type { NextConfig } from "next";
import configuration from "./src/content/business.json";
const nextConfig: NextConfig = {
  distDir: process.env.SPC_TEST_BUILD_DIR || ".next",
  trailingSlash: true,
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    const gtmEnabled = /^GTM-[A-Z0-9]+$/.test(configuration.googleTagManagerId);
    const gtmOrigin = gtmEnabled ? " https://www.googletagmanager.com" : "";
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      {
        key: "Content-Security-Policy",
        value: `default-src 'self'; script-src 'self' 'unsafe-inline'${gtmOrigin}; style-src 'self' 'unsafe-inline'; img-src 'self' data:${gtmOrigin}; font-src 'self'; connect-src 'self'${gtmOrigin}; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'`,
      },
    ];
    // Vercel supplies VERCEL_ENV automatically. Self-hosted deployments use the code setting.
    if (
      (process.env.VERCEL_ENV || configuration.deploymentEnvironment) !==
      "production"
    )
      headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/:path*", headers }];
  },
};
export default nextConfig;
