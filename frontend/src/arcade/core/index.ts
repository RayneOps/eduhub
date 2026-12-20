export const ids = [
  "memory-matrix",
  "logic-grid",
  "bias-detective",
  "the-dilemma",
  "the-governor",
] as const;
export type GameId = (typeof ids)[number];
export type Metrics = Record<string, string | number | boolean>;
export interface ResultV1 {
  version: 1;
  sessionId: string;
  gameId: GameId;
  rulesVersion: string;
  mode: string;
  seed: string;
  startedAt: string;
  finishedAt: string;
  status: "completed" | "abandoned";
  score: number;
  metrics: Metrics;
  proposedBadges: string[];
}
export interface Host {
  player: string;
  enabled?: readonly GameId[];
  day(): string;
  load(key: string): string | null;
  save(key: string, value: string): void;
  submit(result: ResultV1, actions: unknown[]): void;
  exit(): void;
  read?(id: GameId): void;
  seed?: string;
  samples?: boolean;
  volatile?: boolean;
}
export function random(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(list: readonly T[], seed: string) {
  const a = [...list],
    r = random(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export type Outcome = {
  score: number;
  metrics: Metrics;
  badges: string[];
  eligible: boolean;
};
export type Props<T> = {
  state: T | null;
  mode: string;
  seed: string;
  samples: boolean;
  done: boolean;
  paused: boolean;
  commit: (state: T, action: unknown, end?: Outcome) => void;
};
export type Session = {
  previous?: number;
  id: string;
  seed: string;
  mode: string;
  start: string;
  state: unknown;
  actions: unknown[];
  result?: ResultV1;
};
export function fresh() {
  return {
    sound: false,
    schema: 2,
    recovered: false,
    history: [] as {
      id: GameId;
      score: number;
      mode: string;
      day: string;
      best: boolean;
    }[],
    version: 1,
    xp: 0,
    processed: [] as string[],
    days: [] as string[],
    badges: {} as Record<string, string>,
    best: {} as Record<string, number>,
    games: {} as Partial<Record<GameId, Session>>,
    sets: {} as Record<string, string[]>,
  };
}
export type Book = ReturnType<typeof fresh>;
export function award(book: Book, r: ResultV1, day: string, eligible: boolean) {
  const { gameId: g, mode, metrics: m } = r,
    key = g + mode;
  if (r.status !== "completed") return;
  book.processed ??= [];
  if (r.sessionId) {
    if (book.processed.includes(r.sessionId)) return;
    book.processed.push(r.sessionId);
  }
  book.history.unshift({
    id: g,
    mode,
    score: r.score,
    day,
    best: r.score > (book.best[key] ?? -1),
  });
  book.history.length = Math.min(100, book.history.length);
  book.best[key] = Math.max(book.best[key] ?? 0, r.score);
  const add = (name: string) => {
    book.badges[name] ??= day;
    if (!r.proposedBadges.includes(name)) r.proposedBadges.push(name);
  };
  function collect(group: string, value: string, n: number, badge: string) {
    book.sets[group] ??= [];
    const set = book.sets[group];
    if (!set.includes(value)) set.push(value);
    if (set.length >= n) add(badge);
  }
  if (mode === "Deterministic" && m.identified)
    collect("rules", String(m.rule), 3, "Strategic Observer");
  if (mode !== "Standard") return;
  r.proposedBadges.forEach(add);
  if (!eligible) return;
  if (g === "logic-grid") {
    collect("cases", String(m.puzzle), 10, "Logical Mind");
    if (r.score === 300)
      collect("hard", String(m.puzzle), 5, "Master Detective");
  }
  if (g === "bias-detective")
    for (const c of String(m.solved || "")
      .split("|")
      .filter(Boolean))
      collect("topics", c, 10, "Bias Hunter");
  const stamp = g + day;
  if (book.days.includes(stamp)) return;
  book.xp +=
    [10, 15, 15, 20, 50][ids.indexOf(g)] +
    (book.days.some((d) => d.startsWith(g)) ? 0 : 25);
  book.days.push(stamp);
  if (ids.every((id) => book.days.some((d) => d.startsWith(id))))
    add("All-Rounder");
  const days = new Set(book.days.map((d) => Date.parse(d.slice(-10))));
  if (
    [...days].some((d) =>
      Array.from({ length: 7 }, (_, i) => days.has(d - i * 86400000)).every(
        Boolean,
      ),
    )
  )
    add("Seven-day streak");
}

export function progress(
  book: Book,
  id: GameId,
  mode: string,
  action: unknown,
  day: string,
) {
  if (
    id === "the-governor" &&
    mode === "Standard" &&
    Array.isArray(action) &&
    action[0] === "pay"
  )
    book.badges["First Budget"] ??= day;
}
