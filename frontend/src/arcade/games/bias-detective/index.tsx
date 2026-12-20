"use client";
import { Fingerprint } from "lucide-react";
import {RayneImage} from "@/design-system/Media";
import { useState } from "react";
import { shuffle, type Props } from "../../core";
import { initial, lesson, grade, records } from "./engine";
import c from "../../ui/style.module.css";
export function BiasDetective({
  state,
  mode,
  seed,
  samples,
  commit,
  done,
}: Props<typeof initial>) {
  const [practice, set] = useState<typeof initial>();
  const deck = practice
    ? records.filter(
        (x) =>
          (samples || x.review === "approved") &&
          state?.missed.includes(x.topic),
      )
    : lesson(mode, seed, samples, state?.topic);
  if (
    mode === "Study" &&
    !state?.topic &&
    records.some((x) => samples || x.review === "approved")
  )
    return (
      <>
        <h3>Choose a concept</h3>
        {[
          ...new Set(
            records
              .filter((x) => samples || x.review === "approved")
              .map((x) => x.topic),
          ),
        ].map((topic) => (
          <button
            type="button"
            key={topic}
            onClick={() => commit({ ...initial, topic }, ["topic", topic])}
          >
            {topic}
          </button>
        ))}
      </>
    );
  const s = practice || state || initial,
    q = deck[s.i],
    full = mode === "Standard" && deck.length === 10,
    last = s.i === deck.length - 1 || (!practice && done);
  if (!q) return <p>No approved cases available yet. Try another game.</p>;
  function send(next: typeof s, a: string) {
    if (practice) {
      set(next);
      return;
    }
    const end =
      (last || (mode === "Survival" && next.missed.length > 0)) && next.locked;
    commit(
      next,
      a,
      end
        ? {
            score: next.score,
            eligible: full,
            metrics: {
              accuracy: next.solved.length + "/" + (next.i + 1),
              missed: next.missed.join(", ") || "None",
              solved: next.solved.join("|"),
            },
            badges: full
              ? [
                  "Junior Investigator",
                  next.unaided >= 8 ? "Sharp Eye" : "",
                  next.unaided === 10 ? "Master of Reason" : "",
                ].filter(Boolean)
              : [],
          }
        : undefined,
    );
  }
  return (
    <>
      <h3>
        {samples ? "Sample · draft" : "Case"} {s.i + 1}/{deck.length} ·{" "}
        {s.score} pts{" "}
        {practice
          ? "· Practice"
          : mode === "Survival"
            ? "· One mistake ends the run"
            : !full
              ? "· Short practice"
              : ""}
      </h3>
      <div className="case-head"><RayneImage src={267669} variant="thumb"/><Fingerprint size={32}/> Evidence file</div>
      <article>
        <small>EVIDENCE　 /　 {q.difficulty}</small>
        <p>{q.story}</p>
        <strong>{q.prompt}</strong>
      </article>
      {shuffle(q.choices, seed + q.id).map((x) => (
        <div key={x.id}>
          <button
            type="button"
            style={{ width: "95%" }}
            disabled={s.locked}
            aria-pressed={s.choice === x.id}
            onClick={() => send({ ...s, choice: x.id }, x.id)}
          >
            {x.id}
            {s.locked && x.id === q.answer ? " ✓" : ""}
          </button>
          {s.locked && <p>{x.explanation}</p>}
        </div>
      ))}
      {s.locked ? (
        <>
          <article>
            {s.choice === q.answer
              ? "Good catch!"
              : "Look again at " + q.answer + "."}{" "}
            Next time ask — {q.takeaway}
          </article>
          {!last && (
            <button
              type="button"
              onClick={() =>
                send(
                  { ...s, i: s.i + 1, choice: "", hint: false, locked: false },
                  "next",
                )
              }
            >
              Next case
            </button>
          )}
          {done && last && !!state?.missed.length && (
            <button type="button" onClick={() => set(initial)}>
              Practise missed concepts
            </button>
          )}
        </>
      ) : (
        <>
          {s.hint ? (
            <p>{q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => send({ ...s, hint: true }, "hint")}
            >
              Clue
            </button>
          )}
          <button
            type="button"
            className={c.primary}
            disabled={!s.choice}
            onClick={() => send(grade(s, q), "confirm")}
          >
            Confirm
          </button>
        </>
      )}
    </>
  );
}
