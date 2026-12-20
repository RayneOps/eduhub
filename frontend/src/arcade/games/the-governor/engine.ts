import { shuffle } from "../../core";
import {
  events,
  expanded,
  news,
  baseline,
  model,
  names,
  type Effect,
  type Response,
} from "./rules";
export const round = (n: number) => Math.sign(n) * Math.round(Math.abs(n));
const clamp = (x: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, x));
export const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
export const signed = (x: number) => (x >= 0 ? "+" + x : String(x));
export function city(version = 1) {
  return {
    version,
    year: 1,
    values: [45, 50, 35, 55, 60, 65, 50],
    revenue: 100,
    reserve: 10,
    debt: 20,
    due: [] as Effect[],
    history: [] as {
      title: string;
      debt: number;
      reserve: number;
      revenue: number;
      alternative: string;
      lines: string[];
      values: number[];
      budget: number[];
    }[],
  };
}
export type City = ReturnType<typeof city>;
export const repay = (s: City) =>
  s.year === 1 ? 0 : Math.min(model.repay, s.debt);
export const available = (s: City) => s.revenue - repay(s);
export function crisis(
  seed: string,
  year: number,
  tutorial = false,
  version = 1,
) {
  const [title, base, ...paid] = tutorial
    ? events[0]
    : shuffle(version === 2 ? expanded : events, seed)[year - 1];
  const options: Response[] = [["Accept", 0], ...paid];
  return {
    title,
    base,
    options,
    story: news[expanded.findIndex((x) => x[0] === title)],
  };
}
export function budget(s: City, b: number[]) {
  if (
    s.year > 10 ||
    b.length !== 7 ||
    b.some((v) => !Number.isInteger(v) || v < 0) ||
    sum(b) !== available(s)
  )
    throw Error("Invalid budget");
  const v = [...s.values],
    lines = [
      "Revenue " + s.revenue + " − repayment " + repay(s) + " = " + sum(b),
      "Debt " + s.debt + " → " + (s.debt - repay(s)),
      "Reserve " + s.reserve + " → " + (s.reserve + b[6]),
    ];
  const due = s.due.filter((x) => x[2] !== s.year);
  function apply(i: number, d: number, source: string) {
    const old = v[i];
    v[i] = clamp(old + d);
    lines.push(
      source +
        " · " +
        names[i] +
        " " +
        old +
        " → " +
        v[i] +
        " (" +
        signed(v[i] - old) +
        ")",
    );
  }
  function schedule(i: number, x: number, delay: number) {
    due.push([i, x, s.year + delay]);
    lines.push(
      "Year " +
        (s.year + delay) +
        " · " +
        names[i] +
        " " +
        signed(x) +
        (s.year + delay > 10 ? " beyond term" : ""),
    );
  }
  for (const [i, d, y] of s.due) if (y === s.year) apply(i, d, "Delayed");
  baseline.forEach((base, i) => {
    apply(
      i,
      clamp(round((b[i] - base) / model.divisor), -model.cap, model.cap),
      "Spend " + b[i],
    );
  });
  if (b[0] >= model.education) schedule(4, 2, 2);
  return {
    v,
    due,
    lines,
    apply,
    schedule,
    reserve: s.reserve + b[6],
    debt: s.debt - repay(s),
  };
}
export function closeYear(
  s: City,
  b: number[],
  seed: string,
  choice: number,
  borrow = false,
  tutorial = false,
  voluntary = 0,
): City {
  const { title, base, options } = crisis(seed, s.year, tutorial, s.version);
  if (!options[choice]) throw Error("Unknown response");
  const [response, cost, ...extra] = options[choice];
  const {
    v,
    due,
    lines,
    apply,
    schedule,
    reserve: fund,
    debt: owed,
  } = budget(s, b);
  const loan = Math.max(0, cost - fund),
    debt = owed + loan - voluntary,
    reserve = fund + loan - cost - voluntary;
  if (
    !Number.isInteger(voluntary) ||
    voluntary < 0 ||
    debt < 0 ||
    reserve < 0 ||
    (voluntary && s.version !== 2)
  )
    throw Error("Invalid repayment");
  lines.push("Extra repayment after response · " + voluntary);
  if (debt > model.limit || (loan && !borrow)) throw Error("Unaffordable");
  lines.push(
    response +
      " · cost " +
      cost +
      ", borrowed " +
      loan +
      ", reserve " +
      reserve +
      ", debt " +
      debt,
  );
  const net = Array(7).fill(0);
  for (const [i, d, delay] of [...base, ...extra])
    if (delay) schedule(i, d, delay);
    else net[i] += d;
  net.forEach((x, i) => {
    if (x && i !== 6) apply(i, x, title);
  });
  if (v[2] >= model.roads) apply(4, 1, "Roads");
  apply(6, round((v[1] + v[4] + v[3] - 3 * v[6]) / 12), "Public mood");
  if (net[6]) apply(6, net[6], title);
  const terms = [
    round((v[4] - 60) / 2),
    round((v[2] - 35) / 4),
    -round(debt / 10),
  ];
  const revenue = clamp(100 + sum(terms), 70, 135);
  lines.push(
    "Next revenue · 100 " +
      signed(terms[0]) +
      " jobs " +
      signed(terms[1]) +
      " roads " +
      signed(terms[2]) +
      " debt → " +
      revenue,
  );
  return {
    version: s.version ?? 1,
    year: s.year + 1,
    values: v,
    reserve,
    debt,
    revenue,
    due,
    history: [
      ...s.history,
      {
        debt,
        reserve,
        revenue,
        alternative: options
          .filter((_, i) => i !== choice)
          .map(
            ([name, price, ...effects]) =>
              name +
              " (" +
              price +
              ") " +
              effects
                .map(
                  ([i, d, y]) =>
                    names[i] + " " + signed(d) + (y ? " next year" : ""),
                )
                .join(", "),
          )
          .join(" / "),
        title: "Year " + s.year + " · " + title + " / " + response,
        lines,
        values: v,
        budget: b,
      },
    ],
  };
}
export function report(s: City) {
  const [e, h, i, f, j, n, a] = s.values;
  const components = [
    (e + h) / 2,
    (j + i) / 2,
    100 - s.debt * 1.5,
    (f + h + i) / 3,
    s.reserve * 4,
    n,
    a,
  ].map((x) => clamp(x));
  const score = round(
    sum(components.map((x, k) => x * model.weights[k])) / 100,
  );
  const changes = s.values
    .map((x, k) => ({ name: names[k], delta: x - city().values[k] }))
    .sort((a, b) => b.delta - a.delta);
  const badges = ["First Budget"];
  if (s.year === 11)
    badges.push(
      "Full Term",
      !s.debt ? "Fiscal Guardian" : "",
      e >= 75 ? "Education Champion" : "",
      score >= 80 && Math.min(...components) >= 50
        ? "Architect of Prosperity"
        : "",
    );
  return { components, score, changes, badges: badges.filter(Boolean) };
}
