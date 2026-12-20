"use client";
import {
  linked,
  generate,
  blocked,
  change,
  path,
  people,
  score,
} from "./engine";
import type { Props } from "../../core";
import c from "../../ui/style.module.css";
type State = {
  n: number;
  m: number[];
  history: number[][];
  h: number;
  w: number;
  note: string;
  links?: string[];
  checked?: number[];
};
export function LogicGrid({
  state: s,
  seed,
  mode,
  commit,
  done,
}: Props<State>) {
  if (!s)
    return (
      <>
        {(mode === "Tutorial" ? [3] : [3, 4]).map((n) => (
          <button
            type="button"
            key={n}
            onClick={() =>
              commit(
                {
                  n,
                  m: Array(n * n).fill(0),
                  history: [],
                  h: 0,
                  w: 0,
                  note: "",
                },
                n,
              )
            }
          >
            {n} × {n}
          </button>
        ))}
      </>
    );
  const { n, m, history, h, w } = s,
    { title, items, solution, clues, words } = s.links
      ? linked(seed, n)
      : generate(seed, n, mode === "Tutorial");
  const picks = items.map((_, r) => m.slice(r * n, r * n + n).indexOf(2));
  const wrong = clues.findIndex(([r, v, b]) => (picks[r] === v) !== b);
  const steps = path(n, clues).map(
    ([r, v]) =>
      people[r] +
      " must have " +
      items[v] +
      ". The clues and earlier matches rule out " +
      items.filter((x) => x !== items[v]).join(", ") +
      ".",
  );
  function hint() {
    let i = clues.findIndex(([r, v, b]) =>
      b ? picks[r] !== v : !m[r * n + v] && !blocked(m, n, r * n + v),
    );
    if (i < 0) {
      const next = path(n, clues).find(([r, v]) => picks[r] !== v);
      if (next) {
        const [r, v] = next;
        const related = clues.flatMap(([person], j) =>
          person === r ? [j + 1] : [],
        );
        commit(
          {
            ...s!,
            h: h + 1,
            note:
              (related.length
                ? "Clues " + related.join(", ")
                : "The remaining matches") +
              " leave only " +
              items[v] +
              " for " +
              people[r] +
              ". Clear any conflicting marks.",
          },
          "hint",
        );
        return;
      }
      i = Math.max(0, wrong);
    }
    const [r, v, b] = clues[i];
    commit(
      {
        ...s!,
        h: h + 1,
        note:
          "Clue " +
          (i + 1) +
          " · " +
          words[i] +
          ". Cross out " +
          (b
            ? items[v] + " for everyone else"
            : items[v] + " for " + people[r]) +
          ".",
      },
      "hint",
    );
  }
  return (
    <>
      <h3>
        {title} · {picks.filter((x) => x >= 0).length}/{n} matches ·{" "}
        {done ? score(n, h, w) : 0} pts
      </h3>
      <small>
        CASE FILE · {n === 3 ? "BEGINNER" : "ADVANCED"}{" "}
        {mode === "Linked" ? (s.links ? "2 / 2" : "1 / 2") : ""}
      </small>
      {s.links && (
        <p>{s.links.map((x, i) => people[i] + " → " + x).join(" · ")}</p>
      )}
      <article
        style={{
          borderLeft: "5px solid #2447FF",
          background:
            "repeating-linear-gradient(#f3f3f3,#f3f3f3 31px,#e5e5e5 32px)",
        }}
      >
        {words.map((x, i) => (
          <label
            style={{
              display: "block",
              textDecoration: s.checked?.includes(i) ? "line-through" : "none",
            }}
            key={x}
          >
            <input
              type="checkbox"
              checked={s.checked?.includes(i) ?? false}
              onChange={() =>
                commit(
                  {
                    ...s,
                    checked: s.checked?.includes(i)
                      ? s.checked.filter((j) => j !== i)
                      : [...(s.checked ?? []), i],
                  },
                  ["clue", i],
                )
              }
            />
            {i + 1}. {x}
          </label>
        ))}
      </article>
      <table>
        <thead>
          <tr>
            <th>Who</th>
            {items.map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((x, r) => (
            <tr key={x}>
              <th>{people[r]}</th>
              {items.map((y, v) => {
                const i = r * n + v,
                  auto = blocked(m, n, i),
                  mark = ["·", "×", "✓"][m[i]];
                return (
                  <td key={y}>
                    <button
                      type="button"
                      aria-label={
                        people[r] +
                        " " +
                        y +
                        " " +
                        (auto ? "automatic cross" : mark)
                      }
                      disabled={done || auto}
                      style={{
                        width: "90%",
                        background: m[i] === 2 ? "#2447FF" : m[i]===1?"#f3f3f3":"white", color:m[i]===2?"white":"black",
                      }}
                      onClick={() =>
                        commit(
                          {
                            ...s,
                            m: change(m, n, i),
                            history: [...history, m],
                            note: "",
                          },
                          i,
                        )
                      }
                    >
                      {auto ? "×" : mark}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Dim crosses follow a match. Clear its tick to edit.{" "}
        {items.some((_, r) =>
          items.every((_, v) => m[r * n + v] === 1 || blocked(m, n, r * n + v)),
        )
          ? "A row has no options left. Undo a cross."
          : items.some((_, v) =>
                items.every(
                  (_, r) => m[r * n + v] === 1 || blocked(m, n, r * n + v),
                ),
              )
            ? "A column has no options left. Undo a cross."
            : ""}
      </p>
      {done ? (
        <article>
          {steps.map((x, i) => (
            <p key={x}>
              {i + 1}. {x}
            </p>
          ))}
        </article>
      ) : (
        <>
          <button
            type="button"
            disabled={!history.length}
            onClick={() =>
              commit(
                {
                  ...s,
                  m: history[history.length - 1],
                  history: history.slice(0, -1),
                  note: "",
                },
                "undo",
              )
            }
          >
            Undo
          </button>
          <button type="button" onClick={hint}>
            Hint
          </button>
          <button
            type="button"
            className={c.primary}
            disabled={picks.includes(-1)}
            onClick={() =>
              wrong >= 0
                ? commit(
                    {
                      ...s,
                      w: w + 1,
                      note:
                        "Check clue " +
                        (wrong + 1) +
                        ". Your matches conflict with it.",
                    },
                    "check",
                  )
                : mode === "Linked" && !s.links
                  ? commit(
                      {
                        ...s,
                        m: Array(n * n).fill(0),
                        history: [],
                        checked: [],
                        note: "Use the first grid to match times.",
                        links: solution.map((v) => items[v]),
                      },
                      "link",
                    )
                  : commit(s, "solve", {
                      score: score(n, h, w),
                      metrics: {
                        hints: h,
                        errors: w,
                        puzzle: title + " " + solution.join(""),
                      },
                      eligible: true,
                      badges: ["Junior Detective"],
                    })
            }
          >
            Check
          </button>
          <p role="status">{s.note}</p>
        </>
      )}
    </>
  );
}
