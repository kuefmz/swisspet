import "server-only";
import publicContact from "@/content/business.json";
// All claims are opt-in. Never infer provider relationships from these fields.
export const business = {
  operator: process.env.OPERATOR_NAME || "",
  address: process.env.OPERATOR_ADDRESS || "",
  email: process.env.OPERATOR_EMAIL || "",
  privacyContact: process.env.PRIVACY_CONTACT_EMAIL || "",
  phone: process.env.BUSINESS_PHONE ?? publicContact.phone,
  whatsapp: process.env.BUSINESS_WHATSAPP ?? publicContact.whatsapp,
  privacyVersion: process.env.PRIVACY_NOTICE_VERSION || "",
  legalApproved: process.env.LEGAL_CONTENT_APPROVED === "true",
  enquiriesEnabled: process.env.ENQUIRIES_ENABLED === "true",
};
export function enquiriesReady() {
  return (
    business.enquiriesEnabled &&
    business.legalApproved &&
    Boolean(
      business.operator &&
      business.address &&
      business.email &&
      business.privacyContact &&
      business.privacyVersion &&
      /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(
        process.env.SHEETS_WEB_APP_URL || "",
      ) &&
      (process.env.SHEETS_SHARED_SECRET || "").length >= 32 &&
      process.env.TRUSTED_CLIENT_IP_HEADER,
    )
  );
}
