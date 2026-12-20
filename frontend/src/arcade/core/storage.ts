import { fresh, ids, type GameId, type Session } from "./index";
export const dailySeed = (id: GameId, day: string) =>
  "daily:v2:" + id + ":" + day;
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const strings = (x: unknown) =>
  Array.isArray(x) && x.every((v) => typeof v === "string");
const num = (x: unknown) =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
function valid(id: GameId, s: Session) {
  if (
    !s ||
    !strings([s.id, s.seed, s.start, s.mode]) ||
    !Array.isArray(s.actions) ||
    (s.previous !== undefined && !num(s.previous)) ||
    (s.result &&
      (!record(s.result.metrics) ||
        !strings(s.result.proposedBadges) ||
        !num(s.result.score)))
  )
    return false;
  const x = s.state;
  if (x === null) return !s.result;
  if (!record(x)) return false;
  switch (id) {
    case "memory-matrix":
      return (
        num(x.level) &&
        Number(x.level) > 0 &&
        strings(x.chosen) &&
        strings(x.misses) &&
        strings(x.previous) &&
        [x.lives, x.attempt, x.run, x.hits, x.total, x.cleared].every(num) &&
        num(x.score) &&
        ["ready", "watch", "pick", "feedback", "end"].includes(String(x.phase))
      );
    case "logic-grid":
      return (
        [3, 4].includes(Number(x.n)) &&
        Array.isArray(x.m) &&
        x.m.length === Number(x.n) ** 2 &&
        strings([x.note]) &&
        [x.h, x.w].every(num) &&
        x.m.every((v) => [0, 1, 2].includes(v)) &&
        Array.isArray(x.history) &&
        x.history.every((row) => Array.isArray(row) && row.every(num)) &&
        (!x.links || strings(x.links)) &&
        (!x.checked || Array.isArray(x.checked))
      );
    case "bias-detective":
      return strings(x.solved) && strings(x.missed) && num(x.i) && num(x.score);
    case "the-dilemma":
      return (
        Array.isArray(x.moves) &&
        strings([x.scene, x.guess]) &&
        x.moves.every((m) => typeof m === "boolean") &&
        x.moves.length <= 10 &&
        (!x.scores ||
          (Array.isArray(x.scores) &&
            x.scores.every(num) &&
            x.scores.length < 3)) &&
        (!x.pair || strings(x.pair))
      );
    case "the-governor": {
      const t = x.town;
      return (
        record(t) &&
        num(t.year) &&
        Number(t.year) >= 1 &&
        Number(t.year) <= 11 &&
        Array.isArray(t.values) &&
        t.values.length === 7 &&
        t.values.every(num) &&
        Array.isArray(t.history) &&
        t.history.length === Number(t.year) - 1 &&
        t.history.every(
          (h) =>
            record(h) &&
            Array.isArray(h.values) &&
            strings([h.title, h.alternative ?? ""]) &&
            strings(h.lines) &&
            Array.isArray(h.budget),
        ) &&
        Array.isArray(t.due) &&
        t.due.every(
          (d) =>
            Array.isArray(d) &&
            d.length === 3 &&
            d.every(Number.isInteger) &&
            d[0] >= 0 &&
            d[0] < 7,
        ) &&
        (t.year !== 11 || x.phase === "ledger") &&
        num(x.extra ?? 0) &&
        [t.debt, t.revenue, t.reserve].every(num) &&
        Array.isArray(x.b) &&
        x.b.length === 7 &&
        x.b.every(num) &&
        ["plan", "event", "ledger"].includes(String(x.phase)) &&
        [-1, 0, 1, 2].includes(Number(x.choice)) &&
        (x.phase !== "event" ||
          x.b.reduce((a, b) => a + b, 0) ===
            Number(t.revenue) -
              (t.year === 1 ? 0 : Math.min(Number(t.debt), 2)))
      );
    }
  }
}
export function restore(raw: string | null) {
  const b = fresh();
  if (!raw) return b;
  try {
    const v = JSON.parse(raw);
    if (
      v.version !== 1 ||
      !record(v.games) ||
      !num(v.xp) ||
      !strings(v.days) ||
      ![v.best, v.badges, v.sets].every(record) ||
      !Object.values(v.best).every(num) ||
      !Object.values(v.badges).every((x) => typeof x === "string") ||
      !Object.values(v.sets).every(strings)
    )
      throw Error();
    if (v.schema !== undefined && v.schema !== 1 && v.schema !== 2)
      throw Error();
    const legacy = v.schema !== 2;
    Object.assign(b, v, { schema: 2, recovered: false });
    if (!strings(b.processed)) b.processed = [];
    if (
      !Array.isArray(b.history) ||
      !b.history.every(
        (h) => h && num(h.score) && strings([h.mode, h.id, h.day]),
      )
    )
      b.history = [];
    for (const k of Object.keys(b.games))
      if (!ids.includes(k as GameId) || !b.games[k as GameId]) {
        delete b.games[k as GameId];
        b.recovered = true;
      }
    for (const id of ids) {
      const s = b.games[id];
      if (!s) continue;
      if (
        !valid(id, s) ||
        (legacy && ["logic-grid", "bias-detective"].includes(id))
      ) {
        delete b.games[id];
        b.recovered = true;
        continue;
      }
      if (legacy && id === "the-governor" && s.mode === "Standard")
        s.mode = "Baseline";
    }
    return b;
  } catch {
    return { ...fresh(), recovered: true };
  }
}
