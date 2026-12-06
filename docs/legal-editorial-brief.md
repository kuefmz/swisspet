# Legal content completion brief — launch blocker

All four privacy/legal/terms pages are intentionally noindex drafts. The visible text describes the disabled enquiry state; it is not a completed privacy notice. Do not merely flip approval flags. Replace the content in each language, then have the operator and Swiss legal adviser review it against actual practice.

Required verified facts:

- Legal operator name, legal form if applicable, postal address and monitored contact email; identify the controller separately from any cremation provider.
- Hosting provider, regions, security/access log fields and retention. Current application code does not log enquiry payloads, but host logs require review.
- Enquiry fields, optional phone/weight, contact language, five UTM tags, hostname-only referrer, fixed source metadata, UUID/timestamp and notice version. Explain the purpose: answering a general information request; no full home address and no marketing consent requirement.
- Google contracting entity, Apps Script/Sheets processors and sub-processors, account permissions, storage/access regions, international transfers, applicable adequacy or safeguards, and processing agreements. Do not claim Swiss-only hosting.
- Who has sheet access, access-review cadence, retention duration approved by the operator, deletion schedule (including backups and exported copies), and a working access/correction/deletion request contact. None of those policies has been established here.
- Rate-limit HMAC(IP) counters, daily deletion, request token lifetime and security purpose. Configure hosting logs so secrets and request bodies stay out of logs.
- No automatic provider sharing is implemented. Before any future referral, identify the recipient, purpose, exact data and permission/notice process. Confirm any referral fees/conflicts transparently if they exist; do not invent them.
- Optional WhatsApp is an external Meta service. Explain that clicking opens WhatsApp and its own privacy terms apply, that no incoming messages are captured by wa.me, and give any configured business-channel data-handling practices. Never claim a click sent a message.
- Direct GA4 is installed behind optional visitor consent; GTM is suspended. Review Google processing disclosures, property retention/automatic collection settings and consent behaviour. The aggregate event relay remains off. If enabling the aggregate adapter, identify the collector, lawful processing, retention and any transfers. No enquiry content, email, phone, IP or full URL is forwarded by the application event adapter.
- Explain general information limitations, independent provider contracts, no booking by enquiry, no medical advice, and actual intermediary responsibilities. Do not invent liability exclusions, jurisdiction clauses or cancellation policies for services not offered.

Current authoritative guidance checked 2026-12-05: EDÖB transparency and cross-border transfer pages listed in content-sources.md. Complete policies from actual processing facts rather than speculative boilerplate.
