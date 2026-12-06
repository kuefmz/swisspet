"use client";
import { Arrow } from "@/components/Icons";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { languages, locales, pathFor, type Locale } from "@/lib/routing";
import type { Field } from "@/lib/enquiry";
const subscribeToHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export default function EnquiryForm({
  locale,
  ui: u,
  enabled = true,
  formPage = "contact",
  purpose = "information",
}: {
  locale: Locale;
  enabled?: boolean;
  formPage?: "root" | "home" | "contact";
  purpose?: "information" | "quote";
  ui: (typeof import("@/content/en.json"))["ui"];
}) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    clientReady,
    serverReady,
  );
  const [errors, setErrors] = useState<Field[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const retry = useRef<{ body: string; token: string } | null>(null);
  const inFlight = useRef(false);
  useEffect(() => {
    if (errors.length) summary.current?.focus();
    else if (status) statusRef.current?.focus();
  }, [errors, status]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || inFlight.current || saved) return;
    inFlight.current = true;
    setBusy(true);
    setErrors([]);
    setStatus("");
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams(location.search);
    const payload = {
      ...Object.fromEntries(form),
      locale,
      formPage,
      purpose,
      utm: Object.fromEntries(
        ["source", "medium", "campaign", "content", "term"].map((k) => [
          k,
          (params.get("utm_" + k) || "").slice(0, 120),
        ]),
      ),
      referrerHostname: (() => {
        try {
          return new URL(document.referrer).hostname;
        } catch {
          return "";
        }
      })(),
    };
    const body = JSON.stringify(payload);
    try {
      if (retry.current?.body !== body) {
        const result = await fetch("/api/enquiry-token/", {
          method: "POST",
          referrerPolicy: "origin",
          headers: { "Content-Type": "application/json" },
          body,
        });
        const data = await result.json();
        if (!result.ok) {
          if (data.errors?.length) {
            setErrors(data.errors);
          } else {
            setStatus(u.failure);
          }
          return;
        }
        retry.current = { body, token: data.token };
      }
      const result = await fetch("/api/enquiries/", {
        method: "POST",
        referrerPolicy: "origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, token: retry.current!.token }),
      });
      const data = await result.json();
      if (result.ok && data.success === true) {
        setSaved(true);
        setStatus(purpose === "quote" ? u.quoteSuccess : u.success);
        window.dispatchEvent(
          new CustomEvent("spc:analytics", {
            detail: { event: "form_saved", language: locale },
          }),
        );
      } else {
        if (data.errors) setErrors(data.errors);
        if (data.renewToken) retry.current = null;
        setStatus(u.failure);
      }
    } catch {
      setStatus(u.failure);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  const error = (field: Field) =>
    errors.includes(field) ? (
      <p className="field-error" id={`${field}-error`}>
        {u[`${field}Error`]}
      </p>
    ) : null;
  const attrs = (field: Field) => ({
    "aria-invalid": errors.includes(field) || undefined,
    "aria-describedby": errors.includes(field) ? `${field}-error` : undefined,
  });
  function input(
    field: Field,
    type: string,
    required: boolean,
    maxLength: number,
  ) {
    return (
      <div className="form-field">
        <label htmlFor={field}>
          {u[field]}
          {!required ? ` (${u.optional})` : " *"}
        </label>
        <input
          id={field}
          name={field}
          type={type}
          inputMode={field === "weight" ? "decimal" : undefined}
          required={required}
          maxLength={maxLength}
          autoComplete={
            field === "name"
              ? "name"
              : field === "email"
                ? "email"
                : field === "phone"
                  ? "tel"
                  : undefined
          }
          {...attrs(field)}
        />
        {error(field)}
      </div>
    );
  }
  return (
    <form
      method="post"
      action="/api/enquiries/"
      onSubmit={submit}
      noValidate
      aria-describedby={!enabled ? "quote-unavailable" : undefined}
      aria-label={purpose === "quote" ? u.quoteTitle : u.contact}
    >
      {!enabled && (
        <p className="notice" id="quote-unavailable">
          {u.quoteUnavailable}
        </p>
      )}
      <noscript>
        <p className="nojs">{u.nojs}</p>
      </noscript>
      <fieldset
        className="enquiry-fields"
        disabled={!hydrated || !enabled}
        aria-label={purpose === "quote" ? u.quoteTitle : u.contact}
      >
        <p className="form-notice">{u.required}</p>
        {errors.length > 0 && (
          <div
            className="error-summary"
            ref={summary}
            tabIndex={-1}
            role="alert"
          >
            <p>{u.errors}</p>
            <ul>
              {errors.map((f) => (
                <li key={f}>
                  <a href={`#${f}`}>{u[f]}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="form-grid">
          {input("name", "text", true, 100)}
          {input("email", "email", true, 254)}
          {input("phone", "tel", false, 40)}
          {input("municipality", "text", true, 120)}
          <div className="form-field">
            <label htmlFor="animal">{u.animal} *</label>
            <select
              name="animal"
              id="animal"
              required
              defaultValue=""
              {...attrs("animal")}
            >
              <option value="">{u.choose}</option>
              {(["dog", "cat", "other"] as const).map((x) => (
                <option key={x} value={x}>
                  {u[x]}
                </option>
              ))}
            </select>
            {error("animal")}
          </div>
          {input("petName", "text", false, 100)}
          {input("weight", "text", false, 8)}
          <div className="form-field">
            <label htmlFor="interest">
              {u.interest} ({u.optional})
            </label>
            <select
              name="interest"
              id="interest"
              defaultValue=""
              {...attrs("interest")}
            >
              {["", "individual", "communal", "urns", "transport"].map(
                (value, i) => (
                  <option key={value} value={value}>
                    {u.interestOptions[i]}
                  </option>
                ),
              )}
            </select>
            {error("interest")}
          </div>
          <div className="form-field">
            <label htmlFor="preferredLanguage">{u.preferredLanguage} *</label>
            <select
              id="preferredLanguage"
              name="preferredLanguage"
              required
              defaultValue={locale}
              {...attrs("preferredLanguage")}
            >
              {locales.map((l) => (
                <option lang={l} value={l} key={l}>
                  {languages[l]}
                </option>
              ))}
            </select>
            {error("preferredLanguage")}
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="message">
            {u.message}
            {purpose === "quote" ? ` (${u.optional})` : " *"}
          </label>
          <textarea
            id="message"
            name="message"
            required={purpose !== "quote"}
            maxLength={3000}
            {...attrs("message")}
          />
          {error("message")}
        </div>
        <p className="form-notice">
          {u.notice} <a href={pathFor(locale, "privacy")}>{u.privacyLink}</a>
        </p>
        <button
          className="button"
          disabled={!hydrated || !enabled || busy || saved}
          type="submit"
        >
          {busy ? u.saving : purpose === "quote" ? u.quoteSubmit : u.submit}
          <span aria-hidden="true">
            <Arrow />
          </span>
        </button>
      </fieldset>
      <div
        className="form-status notice"
        ref={statusRef}
        role="status"
        tabIndex={-1}
      >
        {status}
      </div>
    </form>
  );
}
