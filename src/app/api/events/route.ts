import { business } from "@/lib/business";
import { isLocale, pageIds } from "@/lib/site";
export async function POST(request: Request) {
  if (!business.analyticsEnabled || !business.analyticsCollectorUrl)
    return new Response(null, { status: 204 });
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  const raw = await request.text();
  if (raw.length > 500) return new Response(null, { status: 413 });
  try {
    const data = JSON.parse(raw);
    if (
      ![
        "form_saved",
        "whatsapp_click",
        "click_to_call",
        "language_change",
        "provider_referral",
      ].includes(data.event) ||
      !isLocale(data.language) ||
      !pageIds.includes(data.pageId)
    )
      return new Response(null, { status: 400 });
    // Deliberately omit IP, URL, referrer, identifiers and all enquiry content. Never forward input wholesale.
    const url = new URL(business.analyticsCollectorUrl);
    if (url.protocol !== "https:") return new Response(null, { status: 503 });
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.ANALYTICS_COLLECTOR_TOKEN
          ? { Authorization: `Bearer ${process.env.ANALYTICS_COLLECTOR_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        event: data.event,
        language: data.language,
        pageId: data.pageId,
      }),
      signal: AbortSignal.timeout(2000),
    });
  } catch {
    /* Measurement must never affect the visitor's task. */
  }
  return new Response(null, { status: 204 });
}
