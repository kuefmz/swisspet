import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { content, isLocale, origin, pathFor, type Locale } from "./site";
export const fields = [
  "name",
  "petName",
  "interest",
  "email",
  "phone",
  "municipality",
  "animal",
  "weight",
  "preferredLanguage",
  "message",
] as const;
export type Field = (typeof fields)[number];
export type Lead = Record<Field, string> & {
  locale: Locale;
  purpose: "information" | "quote";
  pageUrl: string;
  utm: Record<string, string>;
  referrerHostname: string;
};
const limits: Record<Field, number> = {
  name: 100,
  petName: 100,
  interest: 20,
  email: 254,
  phone: 40,
  municipality: 120,
  animal: 20,
  weight: 8,
  preferredLanguage: 2,
  message: 3000,
};
export function validate(input: Record<string, unknown>): {
  errors: Field[];
  lead?: Lead;
} {
  const errors: Field[] = [];
  const values = {} as Record<Field, string>;
  for (const field of fields) {
    const value =
      typeof input[field] === "string" ? (input[field] as string).trim() : "";
    values[field] = value;
    if (
      value.length > limits[field] ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)
    )
      errors.push(field);
  }
  for (const field of [
    "name",
    "email",
    "municipality",
    "animal",
    "preferredLanguage",
  ] as Field[])
    if (!values[field]) errors.push(field);
  if (input.purpose !== "quote" && !values.message) errors.push("message");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.push("email");
  if (!["dog", "cat", "other"].includes(values.animal)) errors.push("animal");
  if (!isLocale(values.preferredLanguage)) errors.push("preferredLanguage");
  if (
    values.weight &&
    (!/^\d{1,4}([.,]\d{1,2})?$/.test(values.weight) ||
      Number(values.weight.replace(",", ".")) <= 0 ||
      Number(values.weight.replace(",", ".")) > 2000)
  )
    errors.push("weight");
  if (
    !["", "individual", "communal", "urns", "transport"].includes(
      values.interest,
    )
  )
    errors.push("interest");
  if (values.phone && !/^[+\d\s().-]{5,40}$/.test(values.phone))
    errors.push("phone");
  if (errors.length || !isLocale(String(input.locale)))
    return {
      errors: [
        ...new Set(errors.length ? errors : ["preferredLanguage" as Field]),
      ],
    };
  const locale = input.locale as Locale;
  const utm: Record<string, string> = {};
  const params =
    input.utm && typeof input.utm === "object"
      ? (input.utm as Record<string, unknown>)
      : {};
  for (const key of ["source", "medium", "campaign", "content", "term"])
    utm[key] =
      typeof params[key] === "string"
        ? (params[key] as string).replace(/[\u0000-\u001f]/g, "").slice(0, 120)
        : "";
  let hostname = "";
  const suppliedHost =
    typeof input.referrerHostname === "string"
      ? input.referrerHostname.toLowerCase()
      : "";
  if (
    suppliedHost.length <= 253 &&
    /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(suppliedHost)
  )
    hostname = suppliedHost;
  // Accept only actual form locations; ignore arbitrary page URLs.
  return {
    errors: [],
    lead: {
      ...values,
      locale,
      purpose: input.purpose === "quote" ? "quote" : "information",
      pageUrl:
        input.formPage === "root" && locale === "en"
          ? origin + "/"
          : origin +
            pathFor(locale, input.formPage === "home" ? "home" : "contact"),
      utm,
      referrerHostname: hostname,
    },
  };
}
export function digest(data: unknown, secret: string) {
  return createHmac("sha256", secret)
    .update(JSON.stringify(data))
    .digest("hex");
}
export function issueToken(lead: Lead, secret: string) {
  const payload = Buffer.from(
    JSON.stringify({
      id: randomUUID(),
      at: Date.now(),
      hash: digest(lead, secret),
    }),
  ).toString("base64url");
  return payload + "." + digest(payload, secret);
}
export function readToken(token: string, lead: Lead, secret: string) {
  try {
    if (token.length > 1000) return null;
    const [payload, sig] = token.split(".");
    const expected = digest(payload, secret);
    if (
      !sig ||
      sig.length !== expected.length ||
      !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    )
      return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (
      !/^[0-9a-f-]{36}$/.test(data.id) ||
      Date.now() - data.at > 86400000 ||
      data.at > Date.now() + 60000 ||
      data.hash !== digest(lead, secret)
    )
      return null;
    return data as { id: string; at: number };
  } catch {
    return null;
  }
}
export function safeCell(v: unknown) {
  const s = String(v ?? "");
  return /^[\s]*[=+@-]/.test(s) ? "'" + s : s;
}
export function leadRow(lead: Lead, id: string, utc: string, version: string) {
  return [
    "Swiss Pet Cremation",
    "swisspetcremation.ch",
    "Website form",
    id,
    utc,
    lead.pageUrl,
    lead.locale,
    lead.name,
    lead.email,
    lead.phone,
    lead.municipality,
    lead.animal,
    lead.weight,
    lead.preferredLanguage,
    [
      lead.purpose === "quote" ? content[lead.locale].ui.quotePurpose : "",
      lead.petName ? `${content[lead.locale].ui.petName}: ${lead.petName}` : "",
      lead.interest
        ? `${content[lead.locale].ui.interest}: ${content[lead.locale].ui.interestOptions[["", "individual", "communal", "urns", "transport"].indexOf(lead.interest)]}`
        : "",
      lead.message,
    ]
      .filter(Boolean)
      .join("\n"),
    lead.utm.source,
    lead.utm.medium,
    lead.utm.campaign,
    lead.utm.content,
    lead.utm.term,
    lead.referrerHostname,
    version,
  ].map(safeCell);
}
