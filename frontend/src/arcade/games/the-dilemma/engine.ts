import { random, shuffle } from "../../core";
export const rules = [
  "Loyalist",
  "Opportunist",
  "Mirror",
  "Grudger",
  "Forgiver",
  "Unpredictable",
  "Detective",
  "Patient",
] as const;
export type Rule = (typeof rules)[number];
export const explanations = [
  "Always shares.",
  "Always competes.",
  "Shares first and then copies your last choice.",
  "Competes forever after your first competition.",
  "Copies like Mirror, but forgives competition 30% of the time.",
  "Flips a fair coin every round.",
  "Opens share, compete, share, share. If you competed then, copies you. Otherwise competes.",
  "Competes after two consecutive competitions.",
];
export const pool = (practice: boolean) =>
  rules.filter((r) => !practice || !["Forgiver", "Unpredictable"].includes(r));
export function choose(seed: string, mode: string): Rule {
  return mode === "Tutorial"
    ? "Mirror"
    : shuffle(pool(mode === "Deterministic"), seed)[0];
}
// true means compete
export function react(rule: Rule, p: boolean[], draw: number) {
  const last = p[p.length - 1] ?? false;
  switch (rule) {
    case "Loyalist":
      return false;
    case "Opportunist":
      return true;
    case "Mirror":
      return last;
    case "Grudger":
      return p.includes(true);
    case "Forgiver":
      return last && draw >= 0.3;
    case "Unpredictable":
      return draw < 0.5;
    case "Detective":
      return p.length < 4
        ? p.length === 1
        : !p.slice(0, 4).includes(true) || last;
    case "Patient":
      return last && p[p.length - 2] === true;
  }
}
export const payoff = (a: boolean, b: boolean) =>
  a ? (b ? 100 : 500) : b ? 0 : 300;
export function simulate(rule: Rule, moves: boolean[], seed: string) {
  if (moves.length > 10) throw Error("Duel finished");
  const rng = random(seed + "draws");
  let you = 0,
    them = 0,
    mutual = 0;
  const rows = moves.map((a, i) => {
    const b = react(rule, moves.slice(0, i), rng()),
      x = payoff(a, b),
      y = payoff(b, a);
    you += x;
    them += y;
    if (!a && !b) mutual++;
    return { a, b, x, y };
  });
  return { rows, you, them, mutual };
}
export function fits(moves: boolean[], other: boolean[], practice: boolean) {
  return pool(practice).filter((r) =>
    other.every((b, i) =>
      [0, 0.99].some((d) => react(r, moves.slice(0, i), d) === b),
    ),
  );
}
export function laboratory(left: Rule, right: Rule, seed: string) {
  const a: boolean[] = [],
    b: boolean[] = [],
    x = random(seed + "left"),
    y = random(seed + "draws");
  for (let i = 0; i < 10; i++) {
    const l = react(left, b, x()),
      r = react(right, a, y());
    a.push(l);
    b.push(r);
  }
  return simulate(right, a, seed);
}
export const lineup = (seed: string) => shuffle(rules, seed).slice(0, 3);
