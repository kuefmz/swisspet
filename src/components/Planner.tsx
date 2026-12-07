"use client";
import { useState } from "react";
export type PlannerCopy = Pick<
  (typeof import("@/content/en.json"))["ui"],
  | "plannerTitle"
  | "plannerIntro"
  | "plannerProgress"
  | "plannerPrint"
  | "plannerReset"
  | "plannerItems"
>;
export default function Planner({ copy: u }: { copy: PlannerCopy }) {
  const [checked, setChecked] = useState<boolean[]>([
    false,
    false,
    false,
    false,
  ]);
  const done = checked.filter(Boolean).length;
  return (
    <section className="planner section" aria-labelledby="planner-title">
      <div className="planner-heading">
        <p className="eyebrow">{u.plannerTitle}</p>
        <h2 id="planner-title">{u.plannerTitle}</h2>
        <p>{u.plannerIntro}</p>
        <p className="planner-progress" aria-live="polite">
          {u.plannerProgress.replace("{done}", String(done))}
        </p>
        <progress
          value={done}
          max={4}
          aria-label={u.plannerProgress.replace("{done}", String(done))}
        />
      </div>
      <div>
        <fieldset>
          <legend className="sr-only">{u.plannerTitle}</legend>
          {u.plannerItems.map((label, i) => (
            <label
              className={
                checked[i] ? "planner-item is-checked" : "planner-item"
              }
              key={label}
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() =>
                  setChecked(checked.map((v, j) => (j === i ? !v : v)))
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <div className="planner-actions">
          <button type="button" onClick={() => window.print()}>
            {u.plannerPrint}
          </button>
          <button
            type="button"
            onClick={() => setChecked([false, false, false, false])}
          >
            {u.plannerReset}
          </button>
        </div>
      </div>
    </section>
  );
}
