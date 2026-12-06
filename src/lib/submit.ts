import "server-only";
import { business, enquiriesReady } from "./business";
import { validate, digest, readToken, leadRow, issueToken } from "./enquiry";
import { content, isLocale } from "./site";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function handle(request: Request, tokenOnly = false) {
  // No payload is parsed or stored while unavailable.
  if (!enquiriesReady()) return json({ error: "unavailable" }, 503);
  const reqOrigin = request.headers.get("origin");
  const requestOrigin = new URL(request.url).origin;
  if (!reqOrigin || reqOrigin !== requestOrigin)
    return json({ error: "origin" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return json({ error: "content-type" }, 415);
  let raw = "";
  try {
    const reader = request.body?.getReader();
    if (!reader) return json({ error: "body" }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 18000) {
        await reader.cancel();
        return json({ error: "size" }, 413);
      }
      chunks.push(value);
    }
    raw = Buffer.concat(chunks).toString("utf8");
  } catch {
    return json({ error: "body" }, 400);
  }
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw Error();
  } catch {
    return json({ error: "body" }, 400);
  }
  const locale = isLocale(String(input.locale))
    ? (input.locale as "de" | "fr" | "it" | "en")
    : "en";
  if (input.website) return json({ error: content[locale].ui.failure }, 400);
  const { lead, errors } = validate(input);
  if (!lead) return json({ errors, message: content[locale].ui.errors }, 422);
  const secret = process.env.SHEETS_SHARED_SECRET!;
  if (tokenOnly) return json({ token: issueToken(lead, secret) });
  const token = readToken(String(input.token || ""), lead, secret);
  if (!token)
    return json({ error: content[locale].ui.failure, renewToken: true }, 400);
  // Hosting must overwrite this header; see deployment instructions. Fail closed without it.
  const ipHeader = business.trustedClientIpHeader;
  const ip = ipHeader
    ? request.headers.get(ipHeader)?.split(",")[0].trim()
    : null;
  if (!ip) return json({ error: content[locale].ui.failure }, 503);
  const payload = {
    id: token.id,
    at: new Date(token.at).toISOString(),
    client: digest(ip, secret),
    row: leadRow(
      lead,
      token.id,
      new Date(token.at).toISOString(),
      business.privacyVersion,
    ),
  };
  const body = JSON.stringify(payload);
  const timestamp = Date.now().toString();
  try {
    const result = await fetch(business.sheetsWebAppUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "swiss-pet-cremation",
        body,
        timestamp,
        signature: digest({ body, timestamp }, secret),
      }),
      signal: AbortSignal.timeout(25000),
      cache: "no-store",
    });
    const confirmation = await result.json();
    if (result.ok && confirmation.ok === true && confirmation.id === token.id)
      return json({ success: true, message: content[locale].ui.success });
    return json(
      { error: content[locale].ui.failure },
      confirmation.code === "rate" ? 429 : 502,
    );
  } catch {
    return json({ error: content[locale].ui.failure }, 502);
  }
}
