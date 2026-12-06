import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { tagManagerBootstrap } from "../src/lib/tag-manager";
import config from "../next.config";
import configuration from "../src/content/business.json";
test("GTM initialises the data layer and denied consent before its single async load", () => {
  const scripts: Record<string, unknown>[] = [];
  const context = vm.createContext({
    window: { dataLayer: [{ existing: true }] },
    document: {
      createElement: () => ({}),
      head: {
        appendChild: (script: Record<string, unknown>) => {
          assert.equal(context.window.dataLayer[1][0], "consent");
          scripts.push(script);
        },
      },
    },
  });
  const bootstrap = tagManagerBootstrap("GTM-ND5MHH2S")!;
  vm.runInContext(bootstrap, context);
  vm.runInContext(bootstrap, context);
  assert.equal(scripts.length, 1);
  assert.equal(
    scripts[0].src,
    "https://www.googletagmanager.com/gtm.js?id=GTM-ND5MHH2S",
  );
  assert.equal(scripts[0].async, true);
  const layer = context.window.dataLayer;
  assert.equal(layer[0].existing, true);
  assert.equal(layer[1][1], "default");
  assert.equal(layer[1][2].analytics_storage, "denied");
  assert.equal(layer[1][2].ad_storage, "denied");
  assert.equal(layer[1][2].ad_user_data, "denied");
  assert.equal(layer[1][2].ad_personalization, "denied");
  assert.equal(layer[2][0], "js");
  assert.equal(layer[3].event, "gtm.js");
  assert.equal(typeof layer[3]["gtm.start"], "number");
});
test("GTM can be disabled in code and malformed IDs cannot become scripts", () => {
  for (const id of ["", "G-1234", "GTM-<script>", "GTM-ABC&x=1"])
    assert.equal(tagManagerBootstrap(id), null);
});
test("CSP permits the configured GTM host without granting arbitrary script origins", async () => {
  const old = configuration.googleTagManagerId;
  const oldGa = configuration.googleAnalyticsId;
  configuration.googleAnalyticsId = "";
  try {
    configuration.googleTagManagerId = "GTM-ND5MHH2S";
    const policies = await config.headers!();
    const csp = policies[0].headers.find(
      (h) => h.key === "Content-Security-Policy",
    )!.value;
    assert.match(
      csp,
      /script-src 'self' 'unsafe-inline' https:\/\/www\.googletagmanager\.com;/,
    );
    assert.ok(!csp.includes("unsafe-eval"));
    configuration.googleTagManagerId = "";
    const disabled = (await config.headers!())[0].headers.find(
      (h) => h.key === "Content-Security-Policy",
    )!.value;
    assert.ok(!disabled.includes("googletagmanager"));
  } finally {
    configuration.googleTagManagerId = old;
    configuration.googleAnalyticsId = oldGa;
  }
});
