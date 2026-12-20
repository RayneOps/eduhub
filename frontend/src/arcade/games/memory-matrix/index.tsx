"use client";
import { useEffect, useRef, useState } from "react";
import type { Props } from "../../core";
import { start, move, board, type Memory } from "./engine";
import css from "../../ui/style.module.css";
export function MemoryMatrix({
  state,
  mode,
  seed,
  commit,
  paused,
}: Props<Memory>) {
  const s = state ?? start(),
    tutorial = mode === "Tutorial",
    { cells, targets, n } = board(s, seed, tutorial);
  const ordered = ["Sequence", "Reverse"].includes(mode),
    expected = mode === "Reverse" ? [...targets].reverse() : targets;
  const [spoken, speak] = useState(false);
  const feedback = ["end", "feedback"].includes(s.phase),
    watch = s.phase === "watch";
  function send(a: string) {
    const b = move(s, a, seed, tutorial, mode);
    if (s === b) return;
    commit(
      b,
      a,
      b.phase === "end"
        ? {
            score: b.score,
            eligible: b.cleared > 0,
            metrics: {
              highest: b.cleared,
              accuracy: Math.round((b.hits / b.total) * 100) + "%",
              missed: b.misses.join(", ") || "None",
              perfectRun: b.best,
            },
            badges: [
              b.cleared ? "First Recall" : "",
              b.cleared >= 5 ? "Focused Mind" : "",
              b.best >= 5 ? "Perfect Recall" : "",
              b.cleared === 10 ? "Matrix Master" : "",
            ].filter(Boolean),
          }
        : undefined,
    );
  }
  const active = useRef(false),
    dispatch = useRef(send);
  const words = targets.join(", ");
  useEffect(() => {
    dispatch.current = send;
  });
  useEffect(() => {
    if (paused || (!active.current && ["pick", "watch"].includes(s.phase))) {
      dispatch.current("interrupt");
      return;
    }
    if (!watch) return;
    if (spoken && window.speechSynthesis)
      speechSynthesis.speak(new SpeechSynthesisUtterance(words));
    const id = setTimeout(
      () => dispatch.current(document.hidden ? "interrupt" : "hide"),
      mode === "Long reveal"
        ? 9000
        : ordered
          ? targets.length * 900 + 700
          : 3000,
    );
    return () => {
      clearTimeout(id);
      window.speechSynthesis?.cancel();
    };
  }, [s.phase, paused, mode, words, spoken, watch, ordered, targets.length]);
  return (
    <>
      <h3>
        Level {s.level} / {mode === "Endless" ? "∞" : "10"} · ♥ {s.lives} ·{" "}
        {s.score} pts
      </h3>
      {ordered && (
        <p>
          Remember the numbered path. Tap{" "}
          {mode === "Reverse" ? "from highest to lowest" : "in rising order"}.
        </p>
      )}
      {mode === "Distraction" && (
        <p>Ignore the diamonds. Remember only stars.</p>
      )}
      {feedback && (
        <strong>
          {s.lives === 0
            ? "Game over"
            : s.retry
              ? "Try a new pattern"
              : "Level cleared!"}{" "}
          {ordered && expected.join(" → ")}
        </strong>
      )}
      <p aria-live="polite">
        {watch
          ? "Remember the stars"
          : feedback
            ? "✓ Hit · ◎ Missed · × Wrong. Picture a path joining the stars, like a triangle."
            : s.phase === "pick"
              ? "Choose " +
                targets.length +
                " squares · " +
                s.chosen.length +
                " selected"
              : "Watch for " +
                targets.length +
                " stars, then tap their hiding places."}
      </p>
      <div
        className={css.matrix}
        style={{ gridTemplateColumns: "18px repeat(" + n + ",1fr)" }}
      >
        <span />
        {cells.slice(0, n).map((x) => (
          <span key={x}>{x[1]}</span>
        ))}
        {cells.map((x, i) => {
          const pick = s.chosen.includes(x),
            hit = targets.includes(x),
            correct = ordered ? expected[s.chosen.indexOf(x)] === x : hit,
            mark = feedback
              ? pick
                ? correct
                  ? "✓"
                  : "×"
                : hit
                  ? "◎"
                  : ""
              : watch && hit
                ? ordered
                  ? String(targets.indexOf(x) + 1)
                  : "★"
                : watch && mode === "Distraction" && i % 2 === 0
                  ? "◇"
                  : pick
                    ? ordered
                      ? String(s.chosen.indexOf(x) + 1)
                      : "●"
                    : "";
          return (
            <div style={{ display: "contents" }} key={x}>
              {i % n === 0 && <span>{x[0]}</span>}
              <button
                type="button"
                disabled={s.phase !== "pick"}
                aria-label={
                  x + ", " + (mark === "●" ? "selected" : mark || "empty")
                }
                style={
                  watch && ordered && hit
                    ? { animationDelay: targets.indexOf(x) * 900 + "ms" }
                    : undefined
                }
                className={watch && ordered && hit ? css.step : undefined}
                data-mark={mark}
                onClick={() => send(x)}
              >
                {mark}
              </button>
            </div>
          );
        })}
      </div>
      {s.phase === "ready" ? (
        <>
          <button
            type="button"
            className={css.primary}
            onClick={() => {
              active.current = true;
              send("Ready");
            }}
          >
            Ready
          </button>
          <label>
            <input
              type="checkbox"
              checked={spoken}
              onChange={() => speak(!spoken)}
            />{" "}
            Speak coordinates
          </label>
        </>
      ) : s.phase === "pick" ? (
        <button
          type="button"
          className={css.primary}
          disabled={s.chosen.length !== targets.length}
          onClick={() => send("Check")}
        >
          Check
        </button>
      ) : s.phase === "feedback" ? (
        <button type="button" onClick={() => send("Next")}>
          {s.retry ? "Retry" : "Next level"}
        </button>
      ) : null}
    </>
  );
}
