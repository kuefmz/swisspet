import type { Field } from "./enquiry";
export type DraftValues = Record<Field, string>;
export function validateQuoteDraft(v: DraftValues): Field[] {
  const errors: Field[] = [];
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
  for (const field of Object.keys(limits) as Field[])
    if (
      (v[field] || "").length > limits[field] ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v[field] || "")
    )
      errors.push(field);
  for (const field of [
    "name",
    "email",
    "municipality",
    "animal",
    "preferredLanguage",
  ] as Field[])
    if (!v[field]?.trim()) errors.push(field);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email || "")) errors.push("email");
  if (!["dog", "cat", "other"].includes(v.animal)) errors.push("animal");
  if (!["de", "fr", "it", "en"].includes(v.preferredLanguage))
    errors.push("preferredLanguage");
  if (v.phone && !/^[+\d\s().-]{5,40}$/.test(v.phone)) errors.push("phone");
  if (
    v.weight &&
    (!/^\d{1,4}([.,]\d{1,2})?$/.test(v.weight) ||
      Number(v.weight.replace(",", ".")) <= 0 ||
      Number(v.weight.replace(",", ".")) > 2000)
  )
    errors.push("weight");
  if (!["", "individual", "communal", "urns", "transport"].includes(v.interest))
    errors.push("interest");
  return [...new Set(errors)];
}
export function buildQuoteDraft(
  v: DraftValues,
  u: (typeof import("../content/en.json"))["ui"],
): string {
  const topic = ["", "individual", "communal", "urns", "transport"].indexOf(
    v.interest,
  );
  const rows = [
    u.quotePurpose,
    ...(
      [
        "name",
        "email",
        "phone",
        "municipality",
        "animal",
        "petName",
        "weight",
        "preferredLanguage",
        "interest",
        "message",
      ] as Field[]
    )
      .filter((key) => v[key]?.trim())
      .map((key) => {
        const value =
          key === "animal"
            ? u[v.animal as "dog" | "cat" | "other"]
            : key === "interest"
              ? u.interestOptions[topic]
              : v[key].trim();
        return `${u[key]}: ${value}`;
      }),
  ];
  return ["Swiss Pet Cremation", "swisspetcremation.ch", ...rows].join("\n");
}
