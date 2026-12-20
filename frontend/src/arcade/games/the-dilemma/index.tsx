"use client";
import { useState } from "react";
import type { Props } from "../../core";

import {
  rules,
  laboratory,
  lineup,
  type Rule,
  explanations,
  choose,
  simulate,
  fits,
  pool,
  payoff,
} from "./engine";
import c from "../../ui/style.module.css";
type State = {
  scene: string;
  scores?: number[];
  pair?: [Rule, Rule];
  moves: boolean[];
  card: boolean | null;
  guess: string;
};
const label = (v: boolean) => (v ? "Compete" : "Cooperate");
const unsure = "I can’t tell yet";
export function TheDilemma({
  state: s,
  mode,
  seed,
  commit,
  done,
}: Props<State>) {
  const [flip, set] = useState(-1);
  const scores = s?.scores ?? [],
    match = scores.length,
    tournament = mode === "Tournament";
  if (mode === "Strategy Laboratory") {
    const state: State = s ?? {
      scene: "Lab",
      card: null,
      guess: "",
      moves: [],
      pair: ["Mirror", "Detective"],
    };
    const pair = state.pair!,
      run = laboratory(pair[0], pair[1], seed);
    return (
      <>
        <h3>Strategy Laboratory</h3>
        {pair.map((r, i) => (
          <div key={i}>
            <select
              aria-label={"Strategy " + (i + 1)}
              disabled={done}
              value={r}
              onChange={(e) => {
                const next: [Rule, Rule] = [...pair];
                next[i] = e.target.value as Rule;
                commit({ ...state, pair: next }, ["set", i, e.target.value]);
              }}
            >
              {rules.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {explanations[rules.indexOf(r)]}
          </div>
        ))}
        {!done ? (
          <button
            type="button"
            onClick={() =>
              commit(state, "run", {
                score: 0,
                eligible: false,
                badges: [],
                metrics: {
                  first: run.you,
                  second: run.them,
                  mutual: run.mutual,
                  combined: run.you + run.them,
                },
              })
            }
          >
            Run experiment
          </button>
        ) : (
          <>
            <p>
              Both sharing produces 600 together. Taking 500 alone costs the
              pair 100 and can change the next move.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Round</th>
                  {pair.map((r, i) => (
                    <th key={i}>{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {run.rows.map(({ a, b, x, y }, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>
                      {label(a)} +{x}
                    </td>
                    <td>
                      {label(b)} +{y}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </>
    );
  }
  if (!s)
    return (
      <>
        <p>
          Choose a shared task. Each partner follows a secret rule.{" "}
          {tournament && "Play three opponents for a combined personal score."}
        </p>
        {[
          "Maintain a farm canal",
          "Clean the market",
          "Share shop deliveries",
          "Finish a group assignment",
          "Fund a cross-border clinic",
          "Protect the river",
        ].map((scene) => (
          <button
            type="button"
            key={scene}
            onClick={() =>
              commit({ scene, moves: [], card: null, guess: "" }, scene)
            }
          >
            {scene}
          </button>
        ))}
      </>
    );
  const tutorial = mode === "Tutorial",
    practice = mode === "Deterministic",
    rule = tournament ? lineup(seed)[match] : choose(seed, mode),
    { moves, card } = s;
  const index =
    ([
      "Maintain a farm canal",
      "Clean the market",
      "Share shop deliveries",
      "Finish a group assignment",
      "Fund a cross-border clinic",
      "Protect the river",
    ].indexOf(s.scene) +
      match) %
    6;
  const partner = ["Timi", "Zee", "Amara", "Kofi", "Nia", "Mo"][index];
  const { you, them, mutual, rows } = simulate(rule, moves, seed),
    possible = fits(
      moves,
      rows.map((r) => r.b),
      practice,
    );
  const experiment = simulate(
    rule,
    moves.map((a, i) => (i === flip ? !a : a)),
    seed,
  );
  function finish(guess: string) {
    const identified = possible.length === 1 && guess === rule,
      uncertain = possible.length > 1 && guess === unsure;
    if (tournament && match < 2) {
      set(-1);
      commit(
        { ...s!, guess, moves: [], card: null, scores: [...scores, you] },
        guess,
      );
      return;
    }
    commit({ ...s!, guess }, guess, {
      score: scores.reduce((a, b) => a + b, you),
      eligible: !tutorial,
      badges: ["First Agreement", ...(mutual >= 8 ? ["Diplomat"] : [])],
      metrics: {
        ...(tournament ? { fixtures: [...scores, you].join(" / ") } : {}),
        neighbour: them,
        combined: you + them,
        mutual,
        rule,
        identified,
        learning:
          identified || uncertain
            ? "Good evidence reading"
            : "Compare the rules again",
      },
    });
  }
  return (
    <>
      <h3>
        {s.scene} · Round {Math.min(10, moves.length + 1)}/10
      </h3>
      <div style={{ maxWidth: 245, margin: "auto" }}>
        <svg viewBox="0 0 230 112" aria-hidden="true">
          {[0, 1].map((j) => (
            <g
              key={j}
              transform={j ? "translate(230 0) scale(-1 1)" : ""}
              stroke="#192841"
              strokeWidth="3"
            >
              <path
                d="M22 104Q41 35 96 87L100 105Z"
                fill={
                  j
                    ? [
                        "#ffbd55",
                        "#f68871",
                        "#82dfc4",
                        "#a29efa",
                        "#e188c9",
                        "#b6cf6a",
                      ][index]
                    : "#91c3ff"
                }
              />
              <circle
                cx="64"
                cy="44"
                r="30"
                fill={
                  j ? ["#b0673b", "#f9af74", "#8d5130"][index % 3] : "#d89661"
                }
              />
              <path
                d="M34 50Q17 5 64 6Q98 2 96 33L60 23L45 51Z"
                fill="#192841"
              />
              {j === 1 && index % 2 === 1 && (
                <circle cx="78" cy="43" r="10" fill="#fbf8dc" />
              )}
              {j === 1 && index >= 2 && (
                <path
                  d="M26 27Q61 -15 92 20L109 26Z"
                  fill={index > 3 ? "#ffbb59" : "#95c9dc"}
                />
              )}
              <circle cx="78" cy="43" r="2" />
              <path d="M72 57q5 6 13-1" fill="none" />
            </g>
          ))}
          <rect
            x="14"
            y="95"
            width="202"
            height="13"
            rx="4"
            fill="#d88552"
            stroke="#192841"
            strokeWidth="3"
          />
        </svg>
      </div>
      <p>
        {tournament && "Match " + (match + 1) + "/3 · "}Meet {partner},{" "}
        {
          [
            "a farmer",
            "a stallholder",
            "a shop owner",
            "a student",
            "a health organiser",
            "a river ranger",
          ][index]
        }
        .
      </p>
      <strong>
        You · {you}　 /　 {partner} · {them}
      </strong>
      <p>
        Shared rounds · {mutual}/{rows.length}{" "}
        <progress value={mutual} max={10} />
      </p>
      {rows.length > 0 && flip < 0 && (
        <p role="status">
          Round {rows.length} · You {label(rows[rows.length - 1].a)} +
          {rows[rows.length - 1].x} · {partner} {label(rows[rows.length - 1].b)}{" "}
          +{rows[rows.length - 1].y}
        </p>
      )}
      {moves.length < 10 ? (
        <>
          <p>
            {tutorial
              ? "Cooperate means Share. Try sharing twice, competing twice, then sharing twice. "
              : ""}
            Both choices stay hidden until confirmation.
          </p>
          {[false, true].map((a) => (
            <button
              type="button"
              key={label(a)}
              className={c.decision}
              aria-pressed={a === card}
              onClick={() => commit({ ...s, card: a }, label(a))}
            >
              {label(a)}
            </button>
          ))}
          <button
            type="button"
            className={c.primary}
            disabled={card === null}
            onClick={() =>
              commit({ ...s, moves: [...moves, !!card], card: null }, "reveal")
            }
          >
            Reveal
          </button>
        </>
      ) : done ? (
        <article>
          You chose {s.guess}. {partner} used {rule}.{" "}
          {explanations[rules.indexOf(rule)]} Compatible rules include{" "}
          {possible.join(", ")}.{" "}
          {possible.length > 1
            ? "Several rules could have made these moves."
            : "Only one rule fits."}
          <p>
            Together you earned {you + them} of 6,000 possible. Competing
            against a cooperator gains 200 for you but costs the pair 100
            compared with sharing. Experiment · Flip one move and keep later
            choices fixed. No rewards.
          </p>
          <select
            aria-label="Experiment round"
            value={flip}
            onChange={(e) => set(Number(e.target.value))}
          >
            <option value={-1}>Original</option>
            {rows.map((_, i) => (
              <option key={i} value={i}>
                Flip round {i + 1}
              </option>
            ))}
          </select>
          {flip >= 0 && (
            <p>
              Experiment · Combined {experiment.you + experiment.them} · You{" "}
              {experiment.you} / {partner} {experiment.them}
            </p>
          )}
        </article>
      ) : (
        <>
          <p>
            Which rule fits?{" "}
            {practice
              ? "Only deterministic rules are in play."
              : "A coin can produce any sequence."}{" "}
            Choose uncertainty if several fit.
          </p>
          {[...pool(practice), unsure].map((x) => (
            <button type="button" key={x} onClick={() => finish(x)}>
              {x}
            </button>
          ))}
        </>
      )}
      <h3>{flip >= 0 ? "Experiment" : "History"}</h3>
      <table>
        <thead>
          <tr>
            <th>Round</th>
            <th>You</th>
            <th>{partner}</th>
          </tr>
        </thead>
        <tbody>
          {experiment.rows.map(({ a, b, x, y }, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>
                {label(a)} +{x}
              </td>
              <td>
                {label(b)} +{y}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Points · You / {partner}</h3>
      <table>
        <thead>
          <tr>
            <th>You ↓</th>
            <th>Cooperate</th>
            <th>Compete</th>
          </tr>
        </thead>
        <tbody>
          {[false, true].map((a) => (
            <tr key={label(a)}>
              <th>{label(a)}</th>
              {[false, true].map((b) => (
                <td key={label(b)}>
                  <meter
                    min={0}
                    max={500}
                    value={payoff(a, b)}
                    aria-label="Your points"
                    style={{ width: "85%", display: "block", margin: "auto" }}
                  />
                  {payoff(a, b)} / {payoff(b, a)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <details>
        <summary>Possible rules</summary>
        {pool(practice).map((r) => (
          <p key={r}>
            {r} · {explanations[rules.indexOf(r)]}
          </p>
        ))}
      </details>
    </>
  );
}
