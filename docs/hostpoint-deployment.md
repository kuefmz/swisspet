# Connect swisspetcremation.ch at Hostpoint

Checked official documentation on 2026-12-06. No DNS, Hostpoint account, hosting subscription or production deployment has been changed. The repository is ready to deploy with enquiries disabled while the remaining Google and legal configuration is completed.

## Recommended: keep the domain at Hostpoint, run Next.js on Vercel

1. In Vercel, import the GitHub repository **kuefmz/swisspet**, select the Next.js preset and production branch `main`, and use Node 24. Build with `npm run build`; Vercel runs the server routes automatically. Choose a hosting plan whose terms fit this business website.
2. No environment variables are required to publish the information site. Public settings and feature switches are hardcoded in `src/content/business.json`, including the supplied call/WhatsApp number. Keep the form and analytics switches off until their documented requirements are complete. Keep preview deployments access-protected.
3. Deploy, review the preview, then open the project's domain settings. Add **swisspetcremation.ch** and **www.swisspetcremation.ch**. Configure www to redirect permanently to the apex domain, which is the site's canonical origin.
4. Copy the exact DNS values shown for this project. They are project-specific: do not substitute a remembered generic Vercel IP or CNAME target.

## Apply the domain records in Hostpoint

Open the Hostpoint Control Panel, choose the domain, then **Domains → Edit DNS zone**. Back up the current zone before editing. Add or update only the website records using the exact values from Vercel:

| Name in Hostpoint                                 | Type  | Value                                    |
| ------------------------------------------------- | ----- | ---------------------------------------- |
| Empty name for the main domain                    | A     | Exact apex target shown by Vercel        |
| www                                               | CNAME | Exact www target shown by Vercel         |
| As requested, if ownership verification is needed | TXT   | Exact verification value shown by Vercel |

Resolve conflicting website records only after reviewing their purpose. Preserve MX records and email-related SPF, DKIM and DMARC TXT records. Keep Hostpoint nameservers when using this DNS-record approach. In Hostpoint, commit the changes with **Execute now**; then recheck domain validation and HTTPS in Vercel. DNS cache expiry varies, so do not promise a fixed activation time.

## Before opening enquiries

The shared Websiteli spreadsheet already has the dedicated SPC tab. The exact existing Websiteli Apps Script endpoint is now configured in code. Install the provided namespaced SPC handler and router in that same Google project, preserving the legacy handlers. Set its private `SPC_SPREADSHEET_ID` and `SPC_SECRET` properties. The matching authentication secret must stay in secure server-side hosting configuration; it cannot be put in this public repository. Run the read-only `npm run verify:sheets` check before marking the adapter verified in code.

Supply the operator name, postal address, monitored email, privacy contact and actual retention/processor/transfer practices. Replace and review the legal drafts in all four languages. Set the approved privacy notice version. Verify the host-overwritten client-IP header before choosing `trustedClientIpHeader` in the code configuration. Test appends and retries against a dedicated test spreadsheet first, then verify the live destination without fabricated lead rows. Only then enable enquiries and rebuild.

Vercel production/preview detection uses `VERCEL_ENV`. For another host, set `deploymentEnvironment` to `production` in `src/content/business.json` only on the real public deployment. Confirm production responses have no staging noindex header. The privacy/legal drafts remain noindex until their content and central draft policy are updated deliberately.

## Alternative: run everything on Hostpoint

Hostpoint documents Node.js support for **Managed Flex Server M and higher**. Confirm that your subscription and installed Node version support this app. A standard static/FTP upload cannot run the server-side form handlers.

On an eligible Flex Server, install dependencies and build, then run `npm start -- --hostname 127.0.0.1 --port 8080`. Use Hostpoint's Nginx custom proxy mode to forward the website to that loopback port and its Custom Service Control to restart the process. Keep environment secrets server-side. Ask Hostpoint to confirm the client-IP header the proxy overwrites; the app fails closed if trusted IP metadata is unavailable. Set up HTTPS, www-to-apex redirects and preview access controls at the host.

## Post-deployment verification

- Both hostnames work over HTTPS, and www redirects to `https://swisspetcremation.ch/` without loops.
- `/sitemap.xml`, `/robots.txt` and `/llms.txt` return 200 with the correct content types. The sitemap and llms.txt exclude legal drafts and API endpoints.
- Call links use `tel:+41772653306`; WhatsApp uses `wa.me/41772653306` with the correct language reference. No message is sent by clicking alone.
- Check four-language navigation, metadata, 404s, mobile controls and production indexing headers.
- Verify Search Console ownership using the actual token, then submit the sitemap. Production field performance and indexing must be measured after launch.

## Official sources

- Hostpoint DNS editor: https://www.support.hostpoint.ch/en/technical/dns/dns-changes/manually-making-changes-to-the-dns-zone
- Hostpoint Node.js requirements and proxy/service setup: https://www.support.hostpoint.ch/en/products/flex-server/frequently-asked-questions-about-managed-server/node-js-on-flex-servers
- Vercel project domains and DNS values: https://vercel.com/docs/domains/working-with-domains/add-a-domain
- Vercel request-header behaviour: https://vercel.com/docs/headers/request-headers
- Google Apps Script web app deployment: https://developers.google.com/apps-script/guides/web
