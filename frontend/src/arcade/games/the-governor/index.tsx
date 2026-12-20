"use client";
import {useState} from "react";
import type { Props } from "../../core";
import { Dashboard } from "./map";
import {
  city,
  available,
  repay,
  sum,
  report,
  budget,
  closeYear,
  crisis,
  signed,
  type City,
} from "./engine";
import { names, departments, baseline, model, type Effect } from "./rules";
import c from "../../ui/style.module.css";
type State = {
  town: City;
  b: number[];
  phase: string;
  extra?: number;
  choice: number;
};
function plan(town: City, tutorial = false): State {
  const a = available(town);
  return {
    town,
    b: tutorial
      ? [25, 20, 15, 15, 10, 5, 10]
      : [...baseline, Math.max(0, a - sum(baseline))],
    phase: "plan",
    choice: -1,
  };
}
const explain = (effects: Effect[], year: number) =>
  effects
    .map(
      ([i, d, t]) =>
        names[i] +
        " " +
        signed(d) +
        (t ? (year === 10 ? " beyond term" : " next year") : ""),
    )
    .join(", ") || "No automatic change";
export function TheGovernor({ state, mode, seed, commit, done }: Props<State>) {
  const tutorial = mode === "Tutorial",
    s = state ?? plan(city(mode === "Baseline" ? 1 : 2), tutorial),
    { town: t, b, phase, choice } = s;
  const [selection, chooseSection] = useState({phase:"",label:""});
  const current=phase==="plan"?"Budget":phase==="event"?"Decisions":"Reports";
  const section=selection.phase===phase?selection.label:phase==="plan"?"Overview":current;
  const a = available(t),
    diff = a - sum(b),
    r = report(t),
    p = phase === "event" ? budget(t, b) : null;
  const { title, base, options, story } = crisis(
    seed,
    Math.min(t.year, 10),
    tutorial,
    t.version,
  );
  function edit(i: number, v: number) {
    if (Number.isInteger(v) && v >= 0 && v <= a)
      commit({ ...s, b: b.map((x, j) => (i === j ? v : x)) }, [i, v]);
  }
  function finish() {
    const town = closeYear(t, b, seed, choice, true, tutorial, s.extra ?? 0),
      out = report(town);
    commit(
      { ...s, town, phase: "ledger" },
      ["pay", choice, s.extra ?? 0],
      tutorial || town.year === 11
        ? {
            score: out.score,
            eligible: !tutorial,
            metrics: {
              reserve: town.reserve,
              debt: town.debt,
              satisfaction: town.values[6],
            },
            badges: out.badges,
          }
        : undefined,
    );
  }
  const loan =
    choice < 0 || !p ? 0 : Math.max(0, options[choice][1] - p.reserve);
  const decisions = t.history
    .map((item, i) => ({
      title: item.title,
      delta: item.values.map(
        (x, j) => x - (t.history[i - 1]?.values ?? city().values)[j],
      ),
    }))
    .sort((x, y) => sum(y.delta.map(Math.abs)) - sum(x.delta.map(Math.abs)));
  return (
    <>
      <h3>
        Arevia · Year {phase === "ledger" ? t.year - 1 : t.year}/10 · {r.score}{" "}
        pts
      </h3>
      <small>100,000 PEOPLE · MILLION CREDITS · FICTIONAL MODEL</small>
      <div className={c.council}>
        <nav aria-label="City management">{["Overview","Budget","Decisions","Reports","Treasury"].map(label=><button type="button" key={label} aria-pressed={section===label} onClick={()=>chooseSection({phase,label})}>{label}</button>)}</nav>
        <small>Revenue {t.revenue} · Debt {p?.debt??t.debt} · Reserve {p?.reserve??t.reserve}</small>
      </div>
      {section==="Overview"&&<Dashboard town={t} planning={phase==="plan"}/>}
      {section==="Treasury"&&<>
      <article>
        <b>
          Revenue {t.revenue} · Debt {p?.debt ?? t.debt} · Reserve{" "}
          {p?.reserve ?? t.reserve}
        </b>
        {t.due.map(([i, x, y], k) => (
          <div key={k}>
            Year {y} · {names[i]} {signed(x)}{" "}
            {(y ?? 0) > 10 ? "beyond term" : ""}
          </div>
        ))}
      </article>
      <table><tbody><tr><th>Available</th><td>{a}</td></tr><tr><th>Allocated</th><td>{sum(b)}</td></tr><tr><th>Balance</th><td>{diff}</td></tr></tbody></table></>}
      {section!==current&&<><p>{section==="Budget"?"This year’s budget is closed.":section==="Decisions"?"Decisions open after budget allocation.":section==="Reports"?"The annual ledger opens after decisions.":""}</p><button type="button" className={c.primary} onClick={()=>chooseSection({phase,label:current})}>Continue to {current} →</button></>}
      {section==="Budget" && phase === "plan" && (
        <>
          <p>
            Revenue {t.revenue} − repayment {repay(t)} = {a}.{" "}
            {tutorial
              ? "Try this plan and import food when drought hits."
              : "Spend every credit. Each 3 above or below baseline changes an index by 1, rounded and capped at ±5."}
          </p>
          <button
            type="button"
            onClick={() => commit(plan(t, tutorial), "reset allocations")}
          >
            Reset allocations
          </button>
          {t.history.length > 0 && (
            <button
              type="button"
              onClick={() =>
                commit(
                  { ...s, b: t.history[t.history.length - 1].budget },
                  "previous",
                )
              }
            >
              Previous allocations
            </button>
          )}
          <div className={c.budget}>
            {departments.map((name, i) => (
              <div key={name} style={{ borderBottom: "1px solid #ccc" }}>
                <p>
                  {
                    [
                      "Learning · 20 unlocks jobs in two years",
                      "Care · affects public satisfaction",
                      "Roads · 60 unlocks jobs",
                      "Food · protects satisfaction",
                      "Employment · raises revenue",
                      "Conservation · protects ecosystems",
                      "Savings · crisis funds or repayment",
                    ][i]
                  }
                  <br />
                  Last year {t.history[t.history.length - 1]?.budget[i] ??
                    "—"}{" "}
                  ·{" "}
                  {i === 6
                    ? "Save " + b[i]
                    : names[i] +
                      " " +
                      signed(
                        Math.max(
                          -5,
                          Math.min(
                            5,
                            Math.sign(b[i] - baseline[i]) *
                              Math.round(Math.abs(b[i] - baseline[i]) / 3),
                          ),
                        ),
                      )}
                </p>
                <label>
                  {name} · base {baseline[i] ?? 0}{" "}
                  <input
                    style={{ width: 68 }}
                    type="number"
                    min={0}
                    max={a}
                    value={b[i]}
                    onChange={(e) => edit(i, Number(e.target.value))}
                  />
                </label>
                <div>
                  <button
                    type="button"
                    aria-label={"Reduce " + name}
                    disabled={!b[i]}
                    onClick={() => edit(i, b[i] - 1)}
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={a}
                    aria-label={name}
                    value={b[i]}
                    onChange={(e) => edit(i, Number(e.target.value))}
                  />
                  <button
                    type="button"
                    aria-label={"Increase " + name}
                    disabled={b[i] === a}
                    onClick={() => edit(i, b[i] + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className={c.balance} aria-live="polite">
            Allocated {sum(b)} / {a} ·{" "}
            {diff < 0 ? -diff + " over" : diff + " left"}
          </div>
          {!diff && (
            <details>
              <summary>Review budget before confirming</summary>
              {budget(t, b).lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </details>
          )}
          {b[0] >= 20 && (
            <p>
              +2 employment in year {t.year + 2}{" "}
              {t.year > 8 ? "beyond term" : ""}
            </p>
          )}
          <button
            type="button"
            className={c.primary}
            disabled={diff !== 0}
            onClick={() => commit({ ...s, phase: "event" }, ["budget", b])}
          >
            Confirm budget
          </button>
        </>
      )}
      {section==="Decisions" && p && (
        <>
          <article style={{ borderLeft: "6px solid #2447FF" }}>
            <small>◉ AREVIA RADIO · EDITORIAL DRAFT</small>
            <h2>{title}</h2>
            {story}
          </article>
          <p>{explain(base, t.year)}</p>
          {options.map(([name, cost, ...effects], i) => {
            const gap = Math.max(0, cost - p.reserve),
              blocked = p.debt + gap > 60;
            const after = blocked
              ? null
              : closeYear(t, b, seed, i, true, tutorial);
            return (
              <article key={name}>
                <button
                  type="button"
                  disabled={blocked}
                  aria-pressed={choice === i}
                  onClick={() =>
                    commit({ ...s, extra: 0, choice: i }, ["choose", i])
                  }
                >
                  {name} · {cost}
                </button>
                {i > 0 && explain(effects, t.year)}
                <p>
                  {blocked
                    ? "Would exceed debt limit of 60"
                    : gap
                      ? "Borrow " + gap
                      : "No loan"}
                </p>
                {after && (
                  <>
                    Year-end changes ·{" "}
                    {after.values
                      .map((v, j) =>
                        v === p.v[j]
                          ? ""
                          : names[j] + " " + signed(v - p.v[j]) + " → " + v,
                      )
                      .filter(Boolean)
                      .join(", ") || "None"}
                  </>
                )}
              </article>
            );
          })}
          {choice >= 0 && t.version === 2 && (
            <article>
              <label>
                Extra repayment after response
                <input
                  type="number"
                  min={0}
                  max={Math.max(
                    0,
                    Math.min(p.debt, p.reserve - options[choice][1]),
                  )}
                  value={s.extra ?? 0}
                  onChange={(e) => {
                    const x = Number(e.target.value);
                    if (
                      Number.isInteger(x) &&
                      x >= 0 &&
                      x <= Number(e.target.max)
                    )
                      commit({ ...s, extra: x }, ["repay", x]);
                  }}
                />
              </label>
              <p>
                After payment · reserves{" "}
                {Math.max(0, p.reserve - options[choice][1]) - (s.extra ?? 0)} ·
                debt {p.debt + loan - (s.extra ?? 0)}
              </p>
            </article>
          )}
          <button
            type="button"
            className={c.primary}
            disabled={choice < 0}
            onClick={finish}
          >
            {loan ? "Borrow " + loan + " and confirm" : "Confirm response"}
          </button>
        </>
      )}
      {section==="Reports" && done && (
        <article>
          <h2>Leadership report</h2>
          <table>
            <thead>
              <tr>
                {["Year", "Revenue", "Debt", "Saved", "Jobs"].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.history.map((h, i) => (
                <tr key={h.title}>
                  <td>{i + 1}</td>
                  <td>{h.revenue}</td>
                  <td>{h.debt}</td>
                  <td>{h.reserve}</td>
                  <td>{h.values[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Inspect each year below for delayed benefits and alternative
            responses.
          </p>
          These weights are teaching choices. They do not predict a real
          economy.
          {r.components.map((v, i) => (
            <div key={i}>
              {
                [
                  "Human development",
                  "Economy",
                  "Finance",
                  "Quality of life",
                  "Resilience",
                  "Environment",
                  "Satisfaction",
                ][i]
              }{" "}
              ({model.weights[i]}%) · {v.toFixed(1)}
            </div>
          ))}
          <p>
            Strongest improvement · {r.changes[0].name}{" "}
            {signed(r.changes[0].delta)}
            <br />
            Greatest sacrifice or smallest gain · {r.changes[6].name}{" "}
            {signed(r.changes[6].delta)}
          </p>
          {decisions.slice(0, 2).map((d) => (
            <p key={d.title}>
              {d.title} ·{" "}
              {d.delta
                .map((v, i) => (v ? names[i] + " " + signed(v) : ""))
                .filter(Boolean)
                .join(", ")}
            </p>
          ))}
        </article>
      )}
      {section==="Reports" && phase === "ledger" && (
        <>
          <h3>Annual ledger</h3>
          {[...t.history].reverse().map((entry, i) => (
            <details key={entry.title} open={!done && !i}>
              <summary>{entry.title}</summary>
              <article>
                <p>Other choices · {entry.alternative}</p>
                {entry.lines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </article>
            </details>
          ))}
          {!done && (
            <button type="button" onClick={() => commit(plan(t), "next")}>
              Next year
            </button>
          )}
        </>
      )}
    </>
  );
}
