import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { googleAnalyticsBootstrap } from "../src/lib/google-analytics";
import config from "../next.config";
test("GA queues one page view, strips query/referrer, and sends only allowlisted contact events", () => {
  const scripts: Record<string, unknown>[] = [];
  const events: Record<string, (event: unknown) => void> = {};
  const context = vm.createContext({
    window: {
      addEventListener: (key: string, handler: (event: unknown) => void) =>
        (events[key] = handler),
    },
    location: {
      pathname: "/de/",
      search: "?email=private@example.invalid",
      href: "https://swisspetcremation.ch/de/?email=private@example.invalid",
    },
    document: {
      title: "Tierkremation Schweiz",
      referrer: "https://secret.invalid/private",
      documentElement: { lang: "de" },
      addEventListener: (key: string, handler: (event: unknown) => void) =>
        (events[key] = handler),
      createElement: () => ({}),
      head: { appendChild: (s: Record<string, unknown>) => scripts.push(s) },
    },
  });
  const code = googleAnalyticsBootstrap("G-Y7GZDGN37D")!;
  vm.runInContext(code, context);
  vm.runInContext(code, context);
  assert.equal(scripts.length, 1);
  assert.equal(
    scripts[0].src,
    "https://www.googletagmanager.com/gtag/js?id=G-Y7GZDGN37D",
  );
  const layer = context.window.dataLayer;
  assert.equal(layer[0][2].analytics_storage, "denied");
  assert.equal(layer[1][2].analytics_storage, "granted");
  assert.equal(layer[1][2].ad_storage, "denied");
  assert.equal(layer[3][2].send_page_view, false);
  assert.equal(layer[4][1], "page_view");
  assert.equal(layer[4][2].page_location, "https://swisspetcremation.ch/de/");
  assert.equal(layer[4][2].page_referrer, "");
  events.click({
    target: { closest: () => ({ getAttribute: () => "whatsapp_click" }) },
  });
  events["spc:analytics"]({
    detail: {
      event: "form_saved",
      email: "private@example.invalid",
      message: "private message",
    },
  });
  assert.equal(layer[5][1], "whatsapp_click");
  assert.equal(layer[6][1], "form_saved");
  assert.ok(!JSON.stringify(layer).includes("private"));
  context.window["ga-disable-G-Y7GZDGN37D"] = true;
  events.click({
    target: { closest: () => ({ getAttribute: () => "click_to_call" }) },
  });
  assert.equal(layer.length, 7);
});
test("GA rejects malformed IDs and excludes arbitrary paths", () => {
  for (const id of ["", "GTM-ABCD", "G-<script>"])
    assert.equal(googleAnalyticsBootstrap(id), null);
  const context = vm.createContext({
    location: { pathname: "/unknown/private-name/" },
    window: {},
  });
  vm.runInContext(googleAnalyticsBootstrap("G-Y7GZDGN37D")!, context);
  assert.equal(context.window.__spcGaLoaded, undefined);
});
test("CSP permits GA collection without arbitrary hosts or eval", async () => {
  const csp = (await config.headers!())[0].headers.find(
    (h) => h.key === "Content-Security-Policy",
  )!.value;
  assert.ok(csp.includes("https://www.google-analytics.com"));
  assert.ok(csp.includes("https://region1.google-analytics.com"));
  assert.ok(!csp.includes("unsafe-eval"));
});
