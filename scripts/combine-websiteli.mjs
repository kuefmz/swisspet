import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

// The owner-supplied legacy source is kept private, outside Git.
export function combineWebsiteli(legacy, publicCopy = false) {
  // Keep the optional permission-test helper useful without publishing its owner's email.
  if (publicCopy) {
    legacy = legacy.replace(
      /(function authorizeGmail\(\)\s*\{\s*GmailApp\.sendEmail\(\s*)"[^"\n]+@[^"\n]+"/,
      "$1Session.getEffectiveUser().getEmail()",
    );
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(legacy))
      throw new Error(
        "Account-specific email remains; refusing public output.",
      );
  }
  if (/\b(?:SPC_TAB|spcDoPost|websiteliLegacyDoPost)\b/.test(legacy))
    throw new Error(
      "Source already contains SPC routing; refusing a second install.",
    );
  const posts = legacy.match(/\bfunction\s+doPost\s*\(/g) || [];
  const gets = legacy.match(/\bfunction\s+doGet\s*\(/g) || [];
  if (posts.length !== 1 || gets.length > 1)
    throw new Error("Expected one legacy doPost and at most one doGet.");
  let preserved = legacy.replace(
    /\bfunction\s+doPost\s*\(/,
    "function websiteliLegacyDoPost(",
  );
  if (gets.length)
    preserved = preserved.replace(
      /\bfunction\s+doGet\s*\(/,
      "function websiteliLegacyDoGet(",
    );
  else
    preserved +=
      '\nfunction websiteliLegacyDoGet() { return jsonResponse({success:true,service:"Websiteli"}); }\n';
  const combined = [
    "/** Combined from the supplied deployed Websiteli source. Keep the existing manifest, services, identity and deployment URL. */",
    preserved,
    readFileSync(
      new URL("./google-sheets-websiteli.gs", import.meta.url),
      "utf8",
    ),
    readFileSync(new URL("./websiteli-router.gs", import.meta.url), "utf8"),
  ].join("\n\n");
  new vm.Script(combined); // Reject syntax/global-name collisions before delivery.
  return combined;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const [, , input, output] = process.argv;
  if (!input || !output)
    throw new Error(
      "Usage: node scripts/combine-websiteli.mjs PRIVATE_INPUT OUTPUT",
    );
  if (resolve(input) === resolve(output))
    throw new Error("Output must not overwrite the original source.");
  writeFileSync(
    output,
    combineWebsiteli(
      readFileSync(input, "utf8"),
      process.argv.includes("--public"),
    ),
  );
  console.log(
    "Combined script created and syntax checked. No endpoint or spreadsheet was modified.",
  );
}
