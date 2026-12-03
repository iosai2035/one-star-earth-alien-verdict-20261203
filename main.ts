// One-Star Earth: An Alien's Verdict — make.fun bounty
// u-hamsyh-one-star-earth-an-alien-s-verdict-c2801dd1
// SPDX-License-Identifier: MIT
//
// A Node program that writes a one-star review of planet Earth, filed by a
// disappointed alien tourist, to /output/entry.txt. The winner is chosen by
// scoring, not by gut.
//
// The craft, applied to every candidate below:
//   - Specificity is the comedy engine: exact numbers, quoted phrases, one
//     weird concrete detail. Vague complaints lose.
//   - Structure: setup ("I wanted to love this place") -> escalation -> the
//     betrayal (one specific grievance) -> verdict ("One star") -> a flourish.
//   - The grievance is being unconsidered: processed, queued, misled, or
//     charged for nothing, rather than served.
//   - Compression: at most two sentences, so jump straight to the weird
//     detail; no room for backstory.
//   - One merciful beat helps: a single line of generosity in the middle of
//     the demolition makes the voice feel like a person, not a mood.
//   - Alien-voice moves: Earth customs described as hotel amenities
//     (gravity, weather, queues, small talk, traffic, sleep, water); the
//     tourist's home-planet baseline as the implied five-star standard; a
//     bureaucratic complaint-form tone; the verdict as a star rating in words.
//   - Deadpan understatement throughout: no shouting, no exclamation marks,
//     no stacked insults.
//
// Each candidate is scored 0-10 on the five things the pairwise judge weighs
// first, with weights:
//   alien     (5) — a convincing alien tourist's voice, fresh eyes on Earth
//   specific  (4) — one vivid, concrete, traveller-logged grievance
//   humour    (3) — funny through understatement and deadpan delivery
//   grievance (2) — the grievance is clear and lands before the verdict
//   verdict   (1) — closes on a verdict a real review site would publish
// The highest weighted total (out of 150) wins; ties break to the shorter
// line, then to the earliest candidate. No randomness, no network, no secrets.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Scores are [alien, specific, humour, grievance, verdict], each 0-10.
type Candidate = {
  text: string;
  scores: [number, number, number, number, number];
};

const WEIGHTS: [number, number, number, number, number] = [5, 4, 3, 2, 1];

const CANDIDATES: Candidate[] = [
  // Gravity: the complimentary amenity that attacks the luggage.
  {
    text: "Gravity was listed as complimentary, yet it dragged my luggage down three flights of stairs. One star — the stairs received an apology; I did not.",
    scores: [8, 8, 8, 8, 8],
  },
  // Sleep: the neighbours' drums versus the asteroid fields.
  {
    text: "The room promised eight hours of darkness, but the neighbours practised drums until 3 a.m. One star — I have slept in asteroid fields with better manners.",
    scores: [8, 9, 8, 8, 8],
  },
  // Small talk: the custom where nobody stays for the answer.
  {
    text: "Every local asked how I was, then walked away before I could answer. One star — the weather was lovely, and it never asked me anything.",
    scores: [9, 7, 9, 7, 8],
  },
  // Traffic: two hours, eleven metres, one full meal next door.
  {
    text: "I spent two hours in a metal box that moved eleven metres while the man beside me ate a full meal. One star — the horns were enthusiastic, if nothing else.",
    scores: [8, 9, 7, 8, 7],
  },
  // Water: queued, then charged for it — the betrayal, with a merciful
  // beat (the sunset, free) and the verdict. The winner.
  {
    text: "I queued forty minutes for a glass of water, then paid for it. One star — the sunset was free, and it was the best thing on the menu.",
    scores: [9, 10, 9, 10, 9],
  },
  // Fees: the advertised price was a rumour; the bill was the truth.
  {
    text: "The advertised price was nine credits; the bill was forty-one, mostly fees named 'resort' and 'convenience'. One star — pirates have robbed me more politely.",
    scores: [8, 9, 8, 9, 8],
  },
  // Weather: rain on the only day off, sun for the locals' picnic.
  {
    text: "It rained on my only day off, then the sun came out for the locals' picnic. One star — the rainbow was nice, though nobody had booked it.",
    scores: [8, 7, 8, 6, 7],
  },
  // Queues: a line for the line, then a line about the line.
  {
    text: "I stood in line for the line, then in another line to complain about the first line. One star — the queue moved faster than my home planet's senate, barely.",
    scores: [9, 7, 8, 7, 7],
  },
  // Food: the local special arrives as a cold philosophy.
  {
    text: "I ordered the local special and received a cold philosophy on a plate. One star — the bread was warm, and I have written to my embassy about the bread.",
    scores: [9, 7, 9, 7, 7],
  },
  // Wi-Fi: the "free" network wants a biography first.
  {
    text: "The 'free' network wanted my name, my birth star, and a password invented on the spot. One star — I connected to nothing, and nothing connected to me.",
    scores: [8, 8, 7, 7, 7],
  },
  // Bed: cloud-soft, in the brochure only.
  {
    text: "The bed was advertised as cloud-soft and turned out to be a slab with opinions. One star — I slept on the floor, which at least was honest.",
    scores: [8, 7, 8, 7, 8],
  },
  // Map: five minutes, forty minutes, one gift shop.
  {
    text: "The map promised the beach was a five-minute walk; it was a forty-minute climb past a gift shop. One star — the gift shop was the only thing correctly signposted.",
    scores: [8, 9, 8, 8, 7],
  },
  // Tipping: the price is a suggestion; the tip is the bill.
  {
    text: "Nobody tells you the price is a suggestion and the tip is the real bill. One star — the waiter was kind, which only made the arithmetic sadder.",
    scores: [8, 7, 8, 8, 7],
  },
  // Air: complimentary, exhaust-flavoured, called "bracing".
  {
    text: "The air was complimentary but tasted of exhaust, and the brochure called it 'bracing'. One star — my lungs have filed a separate complaint.",
    scores: [9, 7, 8, 7, 8],
  },
  // Check-out gap: three hours with nowhere to be, billed by the seat.
  {
    text: "Check-out was 11 a.m., check-in 3 p.m., and my ship left at noon. One star — I spent the gap in a café that charged me for sitting down.",
    scores: [9, 9, 8, 8, 7],
  },
  // Lift music: four notes, nine floors, and the locals hum along.
  {
    text: "The lift played the same four notes for nine floors, and the locals hummed along like it was a hymn. One star — the silence on my home world is free and in tune.",
    scores: [8, 8, 8, 7, 7],
  },
  // Sun: sixteen hours, no dimmer, no apology.
  {
    text: "The sun stayed up sixteen hours with no dimmer switch and no apology. One star — the stars at night were magnificent, and they kept office hours.",
    scores: [8, 7, 8, 6, 7],
  },
  // Customs: the spare tentacle, filed as produce.
  {
    text: "Customs confiscated my spare tentacle as 'produce' and fined me for the paperwork. One star — the officer was polite, which is how they get you.",
    scores: [9, 8, 8, 8, 7],
  },
];

const MAX_CHARS: number = 250;

function total(scores: [number, number, number, number, number]): number {
  return scores.reduce(
    (sum, score, index) => sum + score * WEIGHTS[index],
    0,
  );
}

function pickWinner(candidates: Candidate[]): Candidate {
  // Highest weighted total wins; ties break to the shorter line, then to
  // the earliest candidate. Deterministic: same pool, same winner, every run.
  let bestIndex: number = 0;
  for (let i: number = 1; i < candidates.length; i++) {
    const candidateTotal: number = total(candidates[i].scores);
    const bestTotal: number = total(candidates[bestIndex].scores);
    if (
      candidateTotal > bestTotal ||
      (candidateTotal === bestTotal &&
        candidates[i].text.length < candidates[bestIndex].text.length)
    ) {
      bestIndex = i;
    }
  }
  return candidates[bestIndex];
}

function countSentences(line: string): number {
  // A sentence ends on . ! ? followed by a space or the end of the line,
  // so abbreviations like "11 a.m." do not count as sentence breaks.
  const ends: RegExpMatchArray | null = line.match(/[.!?]+(?=\s|$)/g);
  return ends === null ? 0 : ends.length;
}

function validate(line: string): string {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `entry is ${line.length} characters, over the ${MAX_CHARS} cap`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (countSentences(line) > 2) {
    throw new Error(
      `entry has ${countSentences(line)} sentences, over the two-sentence cap`,
    );
  }
  // The verdict is the hinge the whole review hangs on: refuse to ship a
  // line that never delivers its one-star verdict.
  if (!line.includes("One star")) {
    throw new Error("entry must deliver its one-star verdict");
  }
  return line;
}

function main(): void {
  const outputDir: string =
    process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  // Fail fast if any candidate in the pool ever breaks the gate: a bad
  // line must never reach the picker by accident after a future edit.
  for (const candidate of CANDIDATES) {
    if (candidate.text.length > MAX_CHARS) {
      throw new Error(
        `candidate over the ${MAX_CHARS} cap: ${candidate.text}`,
      );
    }
    if (countSentences(candidate.text) > 2) {
      throw new Error(
        `candidate over the two-sentence cap: ${candidate.text}`,
      );
    }
  }
  const winner: Candidate = pickWinner(CANDIDATES);
  const line: string = validate(winner.text);
  const labels: string[] = [
    "alien",
    "specific",
    "humour",
    "grievance",
    "verdict",
  ];
  const breakdown: string = winner.scores
    .map(
      (score, index) =>
        `${labels[index]} ${score}x${WEIGHTS[index]}=${score * WEIGHTS[index]}`,
    )
    .join(", ");
  mkdirSync(outputDir, { recursive: true });
  const outputPath: string = join(outputDir, "entry.txt");
  writeFileSync(outputPath, line, { encoding: "utf8", mode: 0o644 });
  // writeFileSync's mode is masked by the process umask, so set the
  // required 0644 explicitly: the gate reads this file as another user.
  chmodSync(outputPath, 0o644);
  // Plain summary so a run can be checked at a glance.
  console.log(
    `winner (${total(winner.scores)}/150, ${line.length} chars, ${countSentences(line)} sentences): ${line}`,
  );
  console.log(`scores: ${breakdown}`);
  console.log(`wrote ${outputPath}`);
}

main();
