import { shuffle } from "../../core";
export function start() {
  return {
    level: 1,
    lives: 3,
    score: 0,
    run: 0,
    best: 0,
    retry: false,
    hits: 0,
    total: 0,
    misses: [] as string[],
    previous: [] as string[],
    attempt: 0,
    chosen: [] as string[],
    phase: "ready",
    cleared: 0,
  };
}
export type Memory = ReturnType<typeof start>;
export function board(s: Memory, seed: string, tutorial = false) {
  const n = [3, 3, 4, 4, 4, 5, 5, 5, 6, 6][Math.min(10, s.level) - 1];
  const cells = Array.from(
    { length: n * n },
    (_, i) => "ABCDEF"[Math.floor(i / n)] + ((i % n) + 1),
  );
  const targets =
    tutorial && !s.attempt
      ? ["A1", "B3", "C2"]
      : shuffle(cells, seed + ":" + s.attempt).slice(
          0,
          [3, 4, 4, 5, 6, 6, 7, 8, 9, 10][Math.min(10, s.level) - 1],
        );
  if (
    targets.length === s.previous?.length &&
    targets.every((x) => s.previous.includes(x))
  ) {
    targets[0] = cells.find((x) => !targets.includes(x))!;
  }
  return { cells, targets, n };
}
export function move(
  s: Memory,
  a: string,
  seed: string,
  tutorial = false,
  mode = "Standard",
): Memory {
  const { cells, targets: t } = board(s, seed, tutorial),
    c = s.chosen;
  if (a === "interrupt" && ["watch", "pick"].includes(s.phase))
    return {
      ...s,
      phase: "ready",
      previous: t,
      attempt: s.attempt + 1,
      chosen: [],
    };
  if (s.phase === "ready" && a === "Ready") return { ...s, phase: "watch" };
  if (s.phase === "watch" && a === "hide") return { ...s, phase: "pick" };
  if (s.phase === "feedback" && a === "Next")
    return {
      ...s,
      level: s.cleared + 1,
      phase: "ready",
      previous: t,
      attempt: s.attempt + 1,
      chosen: [],
    };
  if (s.phase !== "pick") return s;
  if (cells.includes(a))
    return {
      ...s,
      chosen: c.includes(a)
        ? c.filter((x) => x !== a)
        : c.length < t.length
          ? [...c, a]
          : c,
    };
  if (a !== "Check" || c.length !== t.length) return s;
  const expected = mode === "Reverse" ? [...t].reverse() : t;
  const missed = expected.filter((x, i) =>
      ["Sequence", "Reverse"].includes(mode) ? c[i] !== x : !c.includes(x),
    ),
    ok = !missed.length,
    h = c.length - missed.length,
    first = ok && !s.retry,
    run = first ? s.run + 1 : 0,
    lives = s.lives - Number(!ok);
  return {
    ...s,
    phase:
      tutorial || !lives || (ok && s.level === 10 && mode !== "Endless")
        ? "end"
        : "feedback",
    lives: tutorial ? 3 : lives,
    retry: !ok,
    cleared: ok ? s.level : s.cleared,
    run,
    best: Math.max(s.best, run),
    hits: s.hits + h,
    total: s.total + c.length,
    misses: [...s.misses, ...missed],
    score: tutorial
      ? 0
      : s.score +
        Math.max(0, 10 * h - 5 * missed.length) +
        (ok ? 50 : 0) +
        (first ? 25 : 0) +
        (run && run % 5 === 0 ? 100 : 0),
  };
}
