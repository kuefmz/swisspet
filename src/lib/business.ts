import "server-only";
import configuration from "@/content/business.json";
// Public facts and feature switches are configured in code, never in environment variables.
// Authentication secrets remain server-side and must not be committed to this public repository.
export const business = {
  operator: configuration.operator.name,
  address: configuration.operator.address,
  email: configuration.operator.email,
  privacyContact: configuration.operator.privacyContact,
  phone: configuration.phone,
  whatsapp: configuration.whatsapp,
  privacyVersion: configuration.privacyNoticeVersion,
  legalApproved: configuration.features.legalContentApproved,
  enquiriesEnabled: configuration.features.enquiries,
  sheetsWebAppUrl: configuration.googleSheets.webAppUrl,
  sheetsAdapterVerified: configuration.googleSheets.adapterVerified,
  trustedClientIpHeader: configuration.trustedClientIpHeader,
  analyticsEnabled: configuration.features.analytics,
  analyticsCollectorUrl: configuration.analytics.collectorUrl,
  googleSiteVerification: configuration.googleSiteVerification,
};
export function enquiriesReady() {
  return (
    business.enquiriesEnabled &&
    business.legalApproved &&
    business.sheetsAdapterVerified &&
    Boolean(
      business.operator &&
      business.address &&
      business.email &&
      business.privacyContact &&
      business.privacyVersion &&
      /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(
        business.sheetsWebAppUrl,
      ) &&
      (process.env.SHEETS_SHARED_SECRET || "").length >= 32 &&
      business.trustedClientIpHeader,
    )
  );
}
