import { shuffle } from "../../core";
export const stories = [
  ["Drinks at the kiosk", "Water", "Orange juice", "Milk", "Tea"],
  ["Fruit at Makola", "Mango", "Pawpaw", "Banana", "Guava"],
  ["Trips from Accra", "Kumasi", "Tema", "Ho", "Tamale"],
  ["School clubs", "Dance", "Chess", "Drama", "Art"],
  ["Stalls in Lagos", "Yams", "Beans", "Rice", "Maize"],
  ["Kano dye workshop", "Indigo", "Gold", "Green", "Coral"],
  ["Reading circle", "Poems", "Fables", "Maps", "Comics"],
  ["Coastal crossings", "Boat", "Bike", "Bus", "Train"],
  ["Radio hour", "News", "Music", "Quiz", "Sport"],
  ["Nairobi makers", "Lamp", "Basket", "Scarf", "Tray"],
  ["Garden plots", "Okra", "Mint", "Kale", "Peas"],
  ["Museum tour", "Masks", "Coins", "Cloth", "Pots"],
  ["Drum circle", "Bell", "Drum", "Flute", "Harp"],
  ["Wildlife sketchbook", "Crane", "Lion", "Zebra", "Hippo"],
  ["Bakery orders", "Roll", "Bun", "Loaf", "Pie"],
  ["Festival roles", "Host", "Cook", "Guide", "Singer"],
  ["Beach cleanup", "Glass", "Paper", "Metal", "Plastic"],
  ["Sports day", "Relay", "Jump", "Sprint", "Discus"],
];
export const people = ["Amina", "David", "Chinedu", "Zola"];
export type Clue = [number, number, boolean];
export function solutions(n: number, c: Clue[], p: number[] = []): number[][] {
  if (c.some(([r, v, b]) => r < p.length && (p[r] === v) !== b)) return [];
  if (p.length === n) return [p];
  return Array.from({ length: n }, (_, i) => i)
    .filter((i) => !p.includes(i))
    .flatMap((i) => solutions(n, c, [...p, i]));
}
export function generate(seed: string, n: number, tutorial = false, limit = 8) {
  const indices = Array.from({ length: n }, (_, i) => i);
  let story = shuffle(stories, seed)[0],
    clues: Clue[] = [],
    solution: number[] = [];
  if (tutorial) {
    story = stories[0];
    clues = [
      [1, 0, true],
      [0, 2, false],
      [2, 1, false],
    ];
    solution = [1, 0, 2];
  } else {
    for (let k = 0; k < limit; k++) {
      solution = shuffle(indices, seed + k);
      clues = shuffle(
        indices.flatMap((r) =>
          indices
            .filter((v) => v !== solution[r])
            .map((v) => [r, v, false] as Clue),
        ),
        seed + "order" + k,
      );
      for (const x of [...clues]) {
        const shorter = clues.filter((y) => y !== x);
        if (solutions(n, shorter).length === 1) clues = shorter;
      }
      if (path(n, clues).length === n) break;
    }
    if (!limit || path(n, clues).length !== n) {
      solution = indices;
      clues = indices.slice(1).map((r) => [r, r, true]);
    }
  }
  const [title, ...items] = story;
  const words = clues.map(
    ([r, v, b]) => people[r] + (b ? " chose " : " ruled out ") + items[v],
  );
  return { title, items: items.slice(0, n), solution, clues, words, n };
}
export function path(n: number, c: Clue[]) {
  const rows = new Map<number, number>();
  for (let k = 0; k < n; k++)
    for (let r = 0; r < n; r++) {
      const options = Array.from({ length: n }, (_, i) => i).filter(
        (v) =>
          ![...rows.values()].includes(v) &&
          c.every(([a, x, b]) => a !== r || (x === v) === b),
      );
      if (!rows.has(r) && options.length === 1) rows.set(r, options[0]);
    }
  return [...rows];
}
export const score = (n: number, h: number, w: number) =>
  Math.max(0, (n === 3 ? 100 : 200) + (h ? 0 : 50) + (w ? 0 : 50) - 20 * h);
export function blocked(m: number[], n: number, i: number) {
  return m.some(
    (v, j) =>
      v === 2 &&
      j !== i &&
      (j % n === i % n || Math.floor(j / n) === Math.floor(i / n)),
  );
}
export function change(m: number[], n: number, i: number) {
  return blocked(m, n, i) ? m : m.map((v, j) => (j === i ? (v + 1) % 3 : v));
}

export function linked(seed: string, n: number) {
  const first = generate(seed, n),
    second = generate(seed + "time", n);
  const slots = ["Dawn", "Noon", "Dusk", "Night"].slice(0, n);
  const clues = second.clues.map(
    ([item, v, b]) => [first.solution.indexOf(item), v, b] as Clue,
  );
  if (solutions(n, clues).length !== 1 || path(n, clues).length !== n)
    throw Error("Invalid link");
  return {
    title: "Time of choice",
    items: slots,
    clues,
    solution: first.solution.map((i) => second.solution[i]),
    words: second.clues.map(
      ([item, v, b]) =>
        first.items[item] +
        (b ? " was chosen at " : " was not chosen at ") +
        slots[v],
    ),
  };
}
