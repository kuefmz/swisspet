import { readFileSync } from "node:fs";
const configuration = JSON.parse(
  readFileSync("src/content/business.json", "utf8"),
);
const url = new URL(configuration.googleSheets.webAppUrl);
url.searchParams.set("spc", "capabilities");
try {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(25000),
    redirect: "follow",
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error(
      "The configured Web app returns HTML instead of SPC JSON. Update this Google deployment with scripts/websiteli-combined.gs; a Google error page is not a confirmed save. No lead was submitted.",
    );
  const data = await response.json();
  if (
    !response.ok ||
    data.service !== "swiss-pet-cremation" ||
    data.protocol !== "spc-v1"
  )
    throw new Error(
      "The existing Websiteli endpoint is reachable but its SPC handler has not been verified. Install the provided router and namespaced adapter in that Apps Script project, then update the existing deployment.",
    );
  if (data.ready !== true || data.columns !== 22)
    throw new Error(
      "The SPC handler is installed, but its private properties or dedicated-tab headers are not ready.",
    );
  console.log(
    "PASS: existing Websiteli endpoint advertises SPC v1 and the required 22 headers. Read-only check; no lead appended. Authenticated append/retry tests must still use a dedicated test spreadsheet.",
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
