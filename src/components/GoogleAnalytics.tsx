"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { googleAnalyticsBootstrap } from "@/lib/google-analytics";

const key = "spc-analytics-consent-v1";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}
function readChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (
      saved &&
      ["granted", "denied"].includes(saved.choice) &&
      saved.at <= Date.now() &&
      Date.now() - saved.at < 180 * 86400000
    )
      return saved.choice as string;
  } catch {}
  return "unset";
}
function start(id: string) {
  if (document.querySelector("script[data-spc-ga]")) return;
  const code = googleAnalyticsBootstrap(id);
  if (!code) return;
  const script = document.createElement("script");
  script.dataset.spcGa = "true";
  script.textContent = code;
  document.head.appendChild(script);
}

function stop(id: string) {
  if (!document.querySelector("script[data-spc-ga]")) return;
  const w = window as unknown as Record<string, unknown>;
  w["ga-disable-" + id] = true;
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.trim().split("=")[0];
    if (/^_ga(?:_|$)/.test(name)) {
      for (const domain of ["", location.hostname, "." + location.hostname])
        document.cookie =
          name + "=; Max-Age=0; path=/" + (domain ? "; domain=" + domain : "");
    }
  }
  location.reload();
}
type Copy = Pick<
  (typeof import("@/content/en.json"))["ui"],
  | "analyticsTitle"
  | "analyticsNotice"
  | "analyticsAccept"
  | "analyticsDecline"
  | "analyticsSettings"
  | "privacyLink"
>;
export default function GoogleAnalytics({
  id,
  copy: u,
  privacyPath,
}: {
  id: string;
  copy: Copy;
  privacyPath: string;
}) {
  const [open, setOpen] = useState(false);
  const savedChoice = useSyncExternalStore(
    subscribe,
    readChoice,
    () => "unknown",
  );
  const [override, setOverride] = useState<string | null>(null);
  const choice = override || savedChoice;
  useEffect(() => {
    if (choice === "granted") start(id);
    else if (choice === "denied") stop(id);
  }, [choice, id]);
  function choose(choice: "granted" | "denied") {
    try {
      localStorage.setItem(key, JSON.stringify({ choice, at: Date.now() }));
      window.dispatchEvent(new Event("storage"));
    } catch {
      setOverride(choice);
    }

    setOpen(false);
    if (choice === "granted") start(id);
  }
  return (
    <div className="analytics-controls">
      <button
        type="button"
        className="analytics-settings"
        onClick={() => setOpen(true)}
      >
        {u.analyticsSettings}
      </button>
      {(open || choice === "unset") && (
        <aside className="analytics-consent" aria-labelledby="analytics-title">
          <div>
            <h2 id="analytics-title">{u.analyticsTitle}</h2>
            <p>
              {u.analyticsNotice} <a href={privacyPath}>{u.privacyLink}</a>
            </p>
          </div>
          <div className="consent-actions">
            <button type="button" onClick={() => choose("denied")}>
              {u.analyticsDecline}
            </button>
            <button type="button" onClick={() => choose("granted")}>
              {u.analyticsAccept}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
