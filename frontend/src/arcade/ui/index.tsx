"use client";
import { restore, dailySeed } from "../core/storage";
import { TheGovernor } from "../games/the-governor";
import { TheDilemma } from "../games/the-dilemma";
import { BiasDetective } from "../games/bias-detective";
import { LogicGrid } from "../games/logic-grid";
import { useEffect, useState, useRef } from "react";
import {
  progress,
  ids,
  fresh,
  award,
  type GameId,
  type Host,
  type Session,
  type Book,
  type ResultV1,
  type Outcome,
} from "../core";
import { GameCover } from "@/design-system/GameCover";
import { TryGame } from "./TryGame";
import { MemoryMatrix } from "../games/memory-matrix";
import c from "./style.module.css";
const modes = [
  ["Sequence", "Reverse", "Distraction", "Endless", "Daily"],
  ["Linked"],
  ["Survival", "Study", "Daily"],
  ["Tournament", "Strategy Laboratory"],
  [],
];
const views = [MemoryMatrix, LogicGrid, BiasDetective, TheDilemma, TheGovernor];
export const registry = ids.map((id, i) => ({
  id,
  name: [
    "Memory Matrix",
    "Logic Grid",
    "Bias Detective",
    "The Dilemma",
    "The Governor",
  ][i],
  minutes: ["2–5", "5–15", "3–8", "5–10", "15–30"][i],
  color: "var(--rayne-surface)",
  goal: [
    "Remember where the stars hide.",
    "Solve a mystery using clues.",
    "Spot a flaw in an argument.",
    "Learn when to trust a neighbour.",
    "Lead Arevia for ten years.",
  ][i],
  help: [
    "Tap Ready. Once the stars disappear, tap their squares. Tap again to undo. Check all picks together. A miss costs a life. Pausing replaces the pattern.",
    "Match each person to one item. Tap or press Space to cycle blank, × and ✓. Follow the numbered clues.",
    "Read the claim and choose the best explanation. A clue halves the points for that case.",
    "Share or compete for fictional points. Watch what your neighbour does next, then identify their rule.",
    "Spend all available credits, then respond to a crisis. Plan for delayed effects and keep a reserve.",
  ][i],
}));
export function GamePlayer({ gameId, host }: { gameId: GameId; host: Host }) {
  return <Arcade key={gameId} host={host} initial={gameId} />;
}
export function Arcade({ host, initial }: { host: Host; initial?: GameId }) {
  const [id, select] = useState(initial),
    [book, set] = useState<Book>(),
    [paused, pause] = useState(false),
    [help, toggle] = useState(false);
  const key = "arcade:1:" + host.player;
  const snapshot = useRef<string | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const guard = useRef(false);
  useEffect(() => {
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      sync();
    });
    function sync() {
      snapshot.current = host.load(key);
      set(restore(snapshot.current));
    }
    function other(e: StorageEvent) {
      if (e.key === key || e.key === null) sync();
    }
    window.addEventListener("storage", other);
    return () => {
      live = false;
      window.removeEventListener("storage", other);
    };
  }, [host, key]);
  useEffect(() => {
    function hide() {
      if (document.hidden) pause(true);
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  if (!book) return <p>Loading Arcade…</p>;
  const dailyGames = [0,2].filter(j => !host.enabled || host.enabled.includes(ids[j]));
  const i = id ? ids.indexOf(id) : -1,
    g = registry[i],
    session = id ? book.games[id] : undefined,
    View = views[i];
  function save(b: Book) {
    const latest = host.load(key);
    if (latest !== snapshot.current) {
      snapshot.current = latest;
      set(restore(latest));
      return false;
    }
    const raw = JSON.stringify(b);
    host.save(key, raw);
    snapshot.current = raw;
    set(b);
    return true;
  }
  function leave() {
    pause(false);
    toggle(false);
    if (initial || !id) host.exit();
    else select(undefined);
  }
  function uid() {
    return Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) =>
      x.toString(16).padStart(8, "0"),
    ).join("");
  }
  function begin(
    mode: string,
    seed = mode === "Daily" ? dailySeed(id!, host.day()) : host.seed || uid(),
  ) {
    const s: Session = {
      previous:
        session?.seed === seed && session.mode === mode
          ? session.result?.score
          : undefined,
      mode,
      id: uid(),
      seed,
      start: new Date().toISOString(),
      state: null,
      actions: [],
    };
    save({ ...book!, games: { ...book!.games, [id!]: s } });
    pause(false);
    toggle(false);
  }
  function update(
    state: unknown,
    action: unknown,
    end?: Outcome,
    reset = false,
  ) {
    if (!session || guard.current || (session.result && !reset)) return;
    guard.current = true;
    queueMicrotask(() => {
      guard.current = false;
    });
    const b = structuredClone(book!),
      s = b.games[id!]!;
    s.state = state;
    const prev = s.actions[s.actions.length - 1];
    if (
      id === "the-governor" &&
      Array.isArray(action) &&
      Array.isArray(prev) &&
      prev[0] === action[0] &&
      (typeof action[0] === "number" || action[0] === "repay")
    )
      s.actions.pop();
    s.actions.push(action);
    progress(b, id!, s.mode, action, host.day());
    let event: ResultV1 | undefined;
    if (!s.result && (end || reset)) {
      event = s.result = {
        version: 1,
        gameId: id!,
        sessionId: s.id,
        mode: s.mode,
        rulesVersion: s.mode === "Baseline" ? "1" : "2",
        seed: s.seed,
        startedAt: s.start,
        finishedAt: new Date().toISOString(),
        status: reset ? "abandoned" : "completed",
        score: end?.score ?? 0,
        metrics: end?.metrics ?? {},
        proposedBadges: s.mode === "Standard" ? [...(end?.badges ?? [])] : [],
      };
      award(b, event, host.day(), !!end?.eligible);
    }
    if (reset) delete b.games[id!];
    if (!save(b)) return;
    if (event) host.submit(event, s.actions);
    if (reset) pause(false);
  }
  const r = session?.result;
  const recent = Object.entries(book.games).filter(([game]) => !host.enabled || host.enabled.includes(game as GameId)).sort((a, b) =>
    b[1].start.localeCompare(a[1].start),
  );
  function beep() {
    if (!book?.sound || !window.AudioContext) return;
    audio.current ??= new AudioContext();
    const ctx = audio.current;
    const tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.frequency.value = 620;
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    tone.connect(gain);
    gain.connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + 0.1);
  }
  return (
    <main
      className={c.root}
      onPointerDown={beep}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") beep();
      }}
    >
      <header>
        <button type="button" onClick={leave}>
          ← {id && !initial ? "Arcade" : "Exit"}
        </button>
        <button
          type="button"
          aria-pressed={book.sound}
          onClick={() => save({ ...book, sound: !book.sound })}
        >
          Sound {book.sound ? "on" : "off"}
        </button>
        <b>{book.xp} XP</b>
      </header>
      {id && <small>Provisional game XP</small>}
      {book.recovered && (
        <p role="alert">
          An incompatible save was reset. Start a new challenge.
        </p>
      )}
      {host.volatile && (
        <p role="alert">
          Storage unavailable. Progress lasts for this tab only.
        </p>
      )}
      {!id ? (
        <>
          <small className={c.kicker}>Thinking games</small>
          <h1>
            The Arcade<span style={{ color: "var(--rayne-accent)" }}>.</span>
          </h1>
          <p>Train your memory, test a hunch or run a region. Game XP is provisional.</p>
          {dailyGames.length>0 && <div className={c.daily}>
            <strong>Daily challenge</strong>
            {dailyGames.map((j) => (
              <button
                type="button"
                key={j}
                onClick={() => {
                  const target = ids[j],
                    slot = book.games[target];
                  if (slot && !slot.result && slot.mode !== "Daily") {
                    select(target);
                    return;
                  }
                  const seed = dailySeed(target, host.day());
                  if (slot?.seed !== seed)
                    save({
                      ...book,
                      games: {
                        ...book.games,
                        [target]: {
                          mode: "Daily",
                          id: uid(),
                          seed,
                          start: new Date().toISOString(),
                          state: null,
                          actions: [],
                        },
                      },
                    });
                  pause(false);
                  select(target);
                }}
              >
                {j === 0 ? "Recall" : "Reasoning"}
                {book.games[ids[j]] && !book.games[ids[j]]?.result
                  ? " · Continue"
                  : ""}
              </button>
            ))}
            <progress
              aria-label="Daily progress"
              max={dailyGames.length}
              value={
                dailyGames.map(j=>ids[j]).filter((x) =>
                  book.history.some(
                    (h) =>
                      h.id === x && h.day === host.day() && h.mode === "Daily",
                  ),
                ).length
              }
            />
          </div>}
          {recent.length > 0 && (
            <>
              <h2>Recently played</h2>
              {recent.map(([key, x]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => {
                    pause(false);
                    select(key as GameId);
                  }}
                >
                  {x.result ? "Results" : "Continue playing"} ·{" "}
                  {registry.find((g) => g.id === key)?.name}
                </button>
              ))}
            </>
          )}
          {book.history.length>0&&<div><small>Recently played</small><p>{[...new Set(book.history.map(h=>h.id))].slice(0,3).map(k=>registry.find(g=>g.id===k)?.name).join(" · ")}</p></div>}
          <section className={c.cards}>
            {registry.map((item, j) => {
              if (host.enabled && !host.enabled.includes(item.id)) return null;
              const s = book.games[item.id];
              return (
                <div className={c.gameCard} key={item.id}>
                <button
                  type="button"
                  aria-label={
                    item.name +
                    (s ? (s.result ? " Results" : " Continue") : " Play")
                  }
                  disabled={!views[j]}
                  onClick={() => {
                    pause(false);
                    select(item.id);
                  }}
                >
                  <GameCover game={item.id}/>
                  <article>
                    <small>
                      {["Recall","Deduction","Psychology","Strategy","Policy"][j]} · {item.minutes} MIN
                    </small>
                    <h2>{item.name}</h2>
                    {item.goal}
                    {book.history.some((h) => h.id === item.id) && (
                      <small style={{ display: "block", marginTop: 10 }}>
                        {book.history.filter((h) => h.id === item.id).length}{" "}
                        RECENT FINISHES · BEST{" "}
                        {book.best[item.id + (s?.mode ?? "Standard")] ?? "—"}{" "}
                        {s?.mode ?? "Standard"}
                      </small>
                    )}
                    <span className={c.launch}>
                    {s
                      ? s.result
                        ? "Results · " + s.result.score
                        : "Continue · " + s.mode
                      : "Play"}
                    　→</span>
                  </article>
                </button>
                <TryGame game={item.id} name={item.name}/>
                </div>
              );
            })}
          </section>
          <progress aria-label="Achievements unlocked" value={Object.keys(book.badges).length} max={Object.keys(reasons).length}/>
          <details>
            <summary>
              Achievement gallery · {Object.keys(book.badges).length} /{" "}
              {Object.keys(reasons).length}
            </summary>
            <div className={c.stats}>
              {Object.entries(reasons).map(([name, reason]) => (
                <div key={name}>
                  <b>
                    {book.badges[name] ? "✦" : "○"} {name}
                  </b>
                  <p>{reason}</p>
                  {book.badges[name] ?? "Locked"}
                </div>
              ))}
            </div>
          </details>
          <details>
            <summary>Personal bests and recent statistics</summary>
            {registry.map((game) => (
              <article key={game.id}>
                <h3>{game.name}</h3>
                {Object.entries(book.best)
                  .filter(([k]) => k.startsWith(game.id))
                  .map(([k, v]) => (
                    <p key={k}>
                      {k.slice(game.id.length)} · Best {v}
                    </p>
                  ))}
                {book.history
                  .filter((h) => h.id === game.id)
                  .slice(0, 10)
                  .map((h, i) => (
                    <div key={i}>
                      {h.day} · {h.mode} · {h.score} {h.best ? "★" : ""}
                    </div>
                  ))}
              </article>
            ))}
          </details>
          <button
            type="button"
            onClick={() => {
              if (confirm("Clear all guest progress?")) save(fresh());
            }}
          >
            Reset progress
          </button>
        </>
      ) : (
        <section className={c.panel} data-game={id}>
          <div style={{ background: "var(--rayne-surface)" }}>
            <small>
              {g.minutes} MIN　 /　 {session?.mode || "HOW TO PLAY"}
            </small>
            <h2>{g.name}</h2>
          </div>
          {!session ? (
            <>
              <div style={{ maxWidth: 480, margin: "auto" }}>
                <GameCover game={ids[i]}/>
              </div>
              <p>{g.help}</p>
              {(i === 0 || i === 2) && (
                <p>
                  <strong>Classic · Standard scoring</strong>
                </p>
              )}
              <button
                type="button"
                className={c.primary}
                onClick={() => begin("Tutorial")}
              >
                Practice turn
              </button>
              <button type="button" onClick={() => begin("Standard")}>
                Start game
              </button>
              {modes[i].map((m) => (
                <button type="button" key={m} onClick={() => begin(m)}>
                  {m}
                </button>
              ))}
              {i === 4 && (
                <button type="button" onClick={() => begin("Baseline")}>
                  Baseline · v1
                </button>
              )}
              {i === 0 && (
                <button type="button" onClick={() => begin("Long reveal")}>
                  Long reveal · practice
                </button>
              )}
              {i === 3 && (
                <button type="button" onClick={() => begin("Deterministic")}>
                  Deterministic · practice
                </button>
              )}
            </>
          ) : (
            <>
              {!r && (
                <>
                  <button type="button" onClick={() => pause(!paused)}>
                    {paused ? "Resume" : "Pause"}
                  </button>
                  <button type="button" onClick={() => toggle(!help)}>
                    Instructions
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  if (r || confirm("Abandon this session?"))
                    update(null, "reset", undefined, true);
                }}
              >
                {r ? "Choose mode" : "Reset game"}
              </button>
              {help && <p>{g.help}</p>}
              <div hidden={paused && !r}>
                <View
                  key={session.id}
                  state={session.state as never}
                  done={!!r}
                  seed={session.seed}
                  samples={!!host.samples}
                  mode={session.mode}
                  paused={paused}
                  commit={update}
                />
              </div>
              {r && (
                <article className={c.celebrate}>
                  <h2>
                    {session.mode} results · {r.score} pts
                  </h2>
                  Personal best · {book.best[id + session.mode]}
                  {session.previous !== undefined && (
                    <p>
                      Previous score on this seed · {session.previous} (change{" "}
                      {r.score - session.previous})
                    </p>
                  )}
                  <div className={c.stats}>
                    {Object.entries(r.metrics).map(([k, v]) => (
                      <div key={k}>
                        <strong>
                          {k[0].toUpperCase() +
                            k.slice(1).replace(/([A-Z])/g, " $1")}
                        </strong>
                        <br />
                        {typeof v === "boolean"
                          ? v
                            ? "Yes"
                            : "No"
                          : String(v).replaceAll("|", " · ")}
                      </div>
                    ))}
                  </div>
                  {r.proposedBadges.join(" · ")}
                  <hr />
                  <button
                    type="button"
                    className={c.primary}
                    onClick={() =>
                      begin(
                        session.mode === "Tutorial" ? "Standard" : session.mode,
                      )
                    }
                  >
                    {session.mode === "Tutorial" ? "Start game" : "Play again"}
                  </button>
                  <button
                    type="button"
                    onClick={() => begin(session.mode, session.seed)}
                  >
                    Same seed
                  </button>
                  {host.read && (
                    <button type="button" onClick={() => host.read?.(id)}>
                      Read more
                    </button>
                  )}
                  <button type="button" onClick={leave}>
                    Return
                  </button>
                </article>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}
export const reasons: Record<string, string> = {
  "First Recall": "Level one",
  "Focused Mind": "Five levels",
  "Perfect Recall": "Five first tries",
  "Matrix Master": "Ten levels",
  "All-Rounder": "All five games",
  "Seven-day streak": "Seven consecutive days",
  "Junior Detective": "Solved a case",
  "Logical Mind": "Ten different cases",
  "Master Detective": "Five flawless large cases",
  "Junior Investigator": "Finished ten cases",
  "Sharp Eye": "Eight unaided answers",
  "Master of Reason": "Perfect unaided set",
  "Bias Hunter": "Ten concepts",
  "First Agreement": "Completed a duel",
  Diplomat: "Eight shared rounds",
  "Strategic Observer": "Three distinct rules in practice",
  "First Budget": "Completed year one",
  "Full Term": "Ten years",
  "Fiscal Guardian": "Debt free",
  "Education Champion": "Education at least 75",
  "Architect of Prosperity": "80 overall and every component at least 50",
};
