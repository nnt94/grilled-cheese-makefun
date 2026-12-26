// Entry for make.fun: "One-Line Recipe for the Perfect Grilled
// Cheese Sandwich" (slug
// u-zbgdsb-one-line-recipe-for-the-perfect-grilled-7f00ba6b).
// Spec verified from this competition's own kit: exactly one
// line, one sentence, 200 characters or fewer, a recipe a
// stranger could cook exactly: bread, cheese/blend, butter or
// mayo on the crust, low-and-slow heat + timing, one memorable
// trick. No title, list or explanation. Judge: cookability,
// concreteness, trick; vague slogans penalised. $2, 10 paid,
// field 509 at ~16:50 VN 26/12/2026, R1 cutoff 15:05 VN
// 27/12, deadline 15:05 VN 29/12/2026.
//
// v2 rebuild. The v1 line (196/200) was:
//   "Mayo outsides of 2 thick sourdough slices thinly, fill
//   60g grated sharp cheddar + 40g Gruyere, set on 10g cheddar
//   scattered in cold pan, cook low 4 min, flip 3 min, till a
//   lacy frico skirt crisps." (accent on Gruyere in original)
// The frico-skirt mechanism is kept: it is a real, visible,
// memorable trick, unlike the crowd's mayo-crust or lid-steam
// motifs. But re-reading v1 as a stranger who must cook it
// exactly exposed holes the v1 revisions missed:
//   1. No pan type. A cheese skirt welded to bare steel or
//      cast iron sticks and tears on the flip; frico needs a
//      nonstick pan to release intact.
//   2. No release cue. "Flip 3 min" tells the cook to flip on
//      the clock, but a skirt flipped before it crisps and
//      releases rips. The flip must wait for the release.
//   3. Endpoint covers only the skirt. Nothing says the 100g
//      of filling has actually melted; a crisp skirt around a
//      cold centre would still satisfy v1 as written.
//   4. Skirt cheese form unspecified and only 10g. A slice or
//      chunk of cheddar under the sandwich melts into a blob,
//      not a lacy skirt; grated cheese is what fries into
//      frico, and 15g covers the footprint without a thick pad.
//   5. Vague quantities where numbers fit: "thinly" mayo and
//      "thick" slices. Mayo amount decides greasy vs crisp;
//      slice thickness decides whether 4+3 min low heat toasts
//      the crust before the centre melts. Both can be numbers.
//
// v2 base line (185/200) fixes holes 1-2 first: nonstick pan,
// 15g skirt, flip only once the skirt releases. Holes 3-5 are
// held for the revision passes so each change is judged on
// whether it earns its characters:
//   - a melt endpoint for the centre, paid for by telegraphic
//     compression ("onto", "4min") and dropping "sharp";
//   - grated skirt cheese, so the trick works as written;
//   - numbered mayo and slice thickness instead of adjectives,
//     at equal length, plus one character of headroom so the
//     UTF-8 byte count (the accented e in Gruyere is 2 bytes)
//     also stays within 200 even if a gate counts bytes.
//
// Revision 1 (200/200) fixes holes 3-4: "till centre oozes"
// gives the filling its own melt endpoint, so the clock alone
// cannot pass a cold centre, and the skirt cheese is now
// "15g grated cheddar" -- grated is the form that fries into a
// lacy skirt, a slice would blob. Paid for by dropping "sharp"
// (flavour preference, not cookability), "set on" -> "onto"
// (the cheese is still unambiguously under the sandwich), and
// "4 min"/"3 min" -> "4min"/"3min". Exactly 200 characters
// leaves no headroom, which revision 2 addresses.
//
// Revision 2 (199/200) fixes hole 5 at equal length: "Mayo
// thinly" -> "1tbsp mayo" (a measured thin coat for two outer
// faces; unmeasured mayo is how the crust fries greasy) and
// "2 thick" -> "two 2cm" (the slice thickness the 4min+3min
// low timing is calibrated for; a 1cm slice scorches, a 3cm
// slice insulates the centre). Dropping the space in "1tbsp"
// brings the line to 199 characters / 200 UTF-8 bytes, so it
// passes even a byte-counting gate. Final line: every clause
// is a quantity, a timing, an endpoint, or the trick.
//
// Validation is deterministic and self-checking: the sealed
// gate (1-200 chars, one line, one sentence, no edge or
// invisible whitespace, no wrapping quotes) plus the brief's
// required elements (bread, weighed cheese blend, mayo on the
// crust, low heat with per-side timings, the frico trick), so
// a future edit that drops a required element fails loudly
// instead of submitting a prettier but incomplete line.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const MAX_CHARACTERS = 200;
const LINE =
  '1tbsp mayo outside two 2cm sourdough slices, fill 60g grated cheddar + 40g Gruyère, onto 15g grated cheddar in cold nonstick pan, cook low 4min till frico skirt releases, flip 3min till centre oozes.';

const REQUIRED: ReadonlyArray<readonly [string, RegExp]> = [
  ['bread', /sourdough slices/],
  ['weighed cheese blend', /\d+g grated .*cheddar \+ \d+g Gruyère/],
  ['mayo on the crust', /mayo/i],
  ['low heat', /cook low/],
  ['per-side timings', /\d+ ?min.*flip \d+ ?min/],
  ['frico trick', /frico skirt/],
  ['nonstick pan', /nonstick pan/],
];

function validateEntry(text: string): number {
  const count = [...text].length;
  if (count < 1 || count > MAX_CHARACTERS) {
    throw new Error(`entry must be 1-${MAX_CHARACTERS} characters, got ${count}`);
  }
  if (text.trim() !== text || text.trim().length === 0) {
    throw new Error('entry must not be only whitespace or carry edge whitespace');
  }
  if (/[\n\r]/.test(text)) throw new Error('entry must be a single line');
  if (text.startsWith('"') || text.startsWith("'")) {
    throw new Error('entry must not be wrapped in quotation marks');
  }
  if (/ {2,}/.test(text)) throw new Error('entry must not contain consecutive spaces');
  if (/[\u0000-\u001f\u007f-\u009f]/.test(text)) {
    throw new Error('entry must not contain control characters');
  }
  if (/[\u00a0\u200b-\u200d\ufeff]/.test(text)) {
    throw new Error('entry must not contain invisible whitespace');
  }
  const sentenceEnds = text.match(/\.(?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1 || !text.endsWith('.')) {
    throw new Error('entry must be exactly one sentence ending in a full stop');
  }
  for (const [name, pattern] of REQUIRED) {
    if (!pattern.test(text)) {
      throw new Error(`entry is missing required element: ${name}`);
    }
  }
  return count;
}

const count = validateEntry(LINE);
const outPath = process.env.ENTRY_OUT ?? '/output/entry.txt';
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, LINE + '\n', 'utf8');
const written = readFileSync(outPath, 'utf8');
if (written !== LINE + '\n') {
  throw new Error(`read-back mismatch at ${outPath}: ${JSON.stringify(written)}`);
}
validateEntry(written.replace(/\n$/, ''));
console.log(LINE);
console.log(`(${count}/${MAX_CHARACTERS} characters, 1 line, 1 sentence)`);
