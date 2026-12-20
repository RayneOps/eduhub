import { shuffle } from "../../core";
import { more, cues, absent, newTopics } from "./library";
const topics = [
  [
    "Anchoring",
    "The first number sets a reference point without evidence of value.",
    "Which number came first?",
    "What do similar items usually cost?",
    "“These shoes were ₦100,000. Today they cost ₦40,000.” Kemi calls them cheap without checking other shops.",
    "A driver opens at 900 shillings. Musa decides 700 is fair just because it is lower.",
  ],
  [
    "Bandwagon",
    "Popularity stands in for evidence.",
    "Who is following the crowd?",
    "What evidence would matter if nobody else joined?",
    "“Everyone invests in this business,” says a friend. “It must be sound.”",
    "“Half our class uses this revision app, so it must improve marks.”",
  ],
  [
    "Sunk cost",
    "An expense that cannot be recovered drives a new decision.",
    "Can the earlier cost be recovered?",
    "From now on, which choice helps most?",
    "Tari hates the film but stays because the ticket is already paid for.",
    "“We spent two weeks painting this broken cart. We have to keep fixing it even though a replacement costs less.”",
  ],
  [
    "Survivorship bias",
    "Only visible successes are counted. Failures are missing.",
    "Look for missing outcomes.",
    "Who tried and did not succeed?",
    "A writer studies famous dropouts and concludes leaving school brings success. Unsuccessful dropouts never enter the study.",
    "A reporter interviews thriving stalls about their locations. Closed stalls are missing from the claim that these streets guarantee profit.",
  ],
  [
    "Confirmation bias",
    "Evidence is selected to support a belief already held.",
    "What did the person already believe?",
    "What evidence would change my mind?",
    "Ayo believes mornings are best for study. He saves only articles agreeing with him.",
    "“I knew the coach was poor.” Nia replays only the mistakes and skips the successful moves.",
  ],
  [
    "Framing",
    "Equivalent facts feel different because the wording changes.",
    "Rewrite both claims in the same units.",
    "Would the opposite wording change my choice?",
    "Lindi trusts a bus that arrives on time 90% of the time but rejects one late 10% of the time.",
    "“Eight out of ten pass” sounds safer to Ben than “two out of ten fail” for the same exam.",
  ],
  [
    "False dilemma",
    "Two choices are presented as the only possibilities.",
    "Count the options offered.",
    "What third option have we left out?",
    "“Either buy a new school bus today or nobody can travel.” Hiring one is possible.",
    "“Support my market plan or admit you hate traders.” Ada has a different plan to help traders.",
  ],
  [
    "Halo effect",
    "One attractive trait colours judgement of an unrelated skill.",
    "Look for two different qualities.",
    "What shows skill in this specific task?",
    "A dazzling singer is picked as club treasurer purely for her beautiful voice.",
    "“His kit is spotless, so he must be an excellent goalkeeper.”",
  ],
  [
    "False cause",
    "A sequence or association is treated as proof of cause.",
    "What happened just before the change?",
    "What else might have caused this?",
    "“We won after I wore my red socks. The socks caused our victory.”",
    "Rain fell after a radio advert for umbrellas. A listener says the advert brought rain.",
  ],
  [
    "Overgeneralisation",
    "A very small sample becomes a sweeping rule.",
    "How many examples are there?",
    "Would a larger sample tell a different story?",
    "One mango at the market is sour. “Every mango in this town is sour.”",
    "Two minibuses arrive late. “No minibus in Ghana is ever on time.”",
  ],
];
export interface Case {
  id: string;
  version: number;
  topic: string;
  difficulty: string;
  story: string;
  prompt: string;
  choices: { id: string; explanation: string }[];
  answer: string;
  hint: string;
  takeaway: string;
  review: "draft" | "approved";
}
topics.push(...newTopics);
export const records: Case[] = topics.flatMap(
  ([topic, why, hint, takeaway, ...stories], i) =>
    [...stories.map((story, j) => story + "|" + cues[i][j]), ...more[i]].map(
      (entry, j) => {
        const [story, cue] = entry.split("|");
        const others = shuffle(
          topics
            .map((_, k) => k)
            .filter(
              (k) =>
                k !== i && !(i === 3 && k === 18) && !(i === 12 && k === 9),
            ),
          story,
        ).slice(0, 3);
        return {
          id: "sample-" + i + "-" + j,
          version: 2,
          topic,
          difficulty: j ? "medium" : "easy",
          story,
          prompt: "Which thinking mistake fits best?",
          choices: [i, ...others].map((k) => ({
            id: topics[k][0],
            explanation:
              k === i
                ? why + " Here, " + cue + "."
                : "Look for " +
                  absent[k] +
                  " to support this answer. Here the decisive clue is that " +
                  cue +
                  ".",
          })),
          answer: topic,
          hint,
          takeaway,
          review: "draft" as const,
        };
      },
    ),
);
export function lesson(
  mode: string,
  seed: string,
  samples: boolean,
  topic?: string,
) {
  const all = records.filter((q) => samples || q.review === "approved");
  if (mode === "Study")
    return shuffle(
      all.filter((x) => x.topic === topic),
      seed,
    );
  if (mode === "Survival") return shuffle(all, seed);
  if (mode === "Daily") return shuffle(all, seed).slice(0, 1);
  if (mode === "Tutorial") return all.slice(0, 1);
  return deal(seed, samples);
}
export function deal(seed: string, samples = false, pool = records) {
  const all = shuffle(
    pool.filter((x) => samples || x.review === "approved"),
    seed,
  );
  const unique = [...new Map(all.map((x) => [x.topic, x])).values()];
  return [...unique, ...all.filter((x) => !unique.includes(x))].slice(0, 10);
}
export const initial = {
  topic: undefined as string | undefined,
  i: 0,
  run: 0,
  score: 0,
  choice: "",
  hint: false,
  locked: false,
  missed: [] as string[],
  solved: [] as string[],
  unaided: 0,
};
export function grade(s: typeof initial, q: Case) {
  if (s.locked || !q.choices.some((c) => c.id === s.choice)) return s;
  const ok = s.choice === q.answer,
    run = ok ? s.run + 1 : 0,
    unaided = s.unaided + Number(ok && !s.hint);
  return {
    ...s,
    locked: true,
    run,
    unaided,
    score:
      s.score +
      (ok ? (s.hint ? 50 : 100) : 0) +
      (run && run % 5 === 0 ? 100 : 0) +
      (unaided === 10 && s.unaided === 9 ? 250 : 0),
    missed: ok ? s.missed : [...s.missed, q.topic],
    solved: ok ? [...s.solved, q.topic] : s.solved,
  };
}
