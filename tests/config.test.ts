import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../next.config";
import configuration from "../src/content/business.json";
test("preview noindex cannot leak into production or be disabled by an inherited production flag", async () => {
  const oldVercel = process.env.VERCEL_ENV,
    oldDeployment = configuration.deploymentEnvironment;
  try {
    for (const [vercel, deployment, noindex] of [
      ["preview", "production", true],
      ["production", "preview", false],
      ["", "production", false],
      ["", "preview", true],
    ]) {
      if (vercel) process.env.VERCEL_ENV = String(vercel);
      else delete process.env.VERCEL_ENV;
      configuration.deploymentEnvironment = String(deployment);
      const rules = await config.headers!();
      assert.equal(
        rules[0].headers.some((h) => h.key === "X-Robots-Tag"),
        noindex,
      );
    }
  } finally {
    if (oldVercel === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = oldVercel;
    configuration.deploymentEnvironment = oldDeployment;
  }
});
