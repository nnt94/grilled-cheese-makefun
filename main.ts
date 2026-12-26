// Entry for make.fun: "One-Line Recipe for the Perfect Grilled
// Cheese Sandwich" (slug
// u-zbgdsb-one-line-recipe-for-the-perfect-grilled-7f00ba6b).
// Spec verified from this competition's own kit: exactly one
// line, one sentence, 200 characters or fewer, a recipe a
// stranger could cook exactly: bread, cheese/blend, butter or
// mayo on the crust, low-and-slow heat + timing, one memorable
// trick. No title, list or explanation. Judge: cookability,
// concreteness, trick; vague slogans penalised. $2, 10 paid,
// field 29 at build (~15:15 VN 26/12/2026).
//
// Candidates drafted and scored:
//   A mayo-crust classic: sourdough, cheddar+Gruyère, mayo
//     outside, low 4 min/side, press lightly. Cookable but
//     mayo-outside IS the crowd's trick, and "pressing" is
//     advice, not a memorable mechanism. Chosen for v1.
//   B lid-steam: milk bread, Comté+mozzarella, butter, lid
//     first 2 min, rest 1 min. Concrete, but lid-steam is
//     the second-most-common trick and risks a soggy crust
//     exactly as written. Runner-up.
//   C frico skirt: grated cheddar scattered under the
//     sandwich crisps into a lacy cheese skirt welded to the
//     crust. A mechanism, visible endpoint, far rarer motif.
//     Held as revision if A reads generic.
//   D inside-out / cheese outside only: striking, but the
//     brief asks fat on crust + filling; risks reading as
//     not-a-grilled-cheese. Killed.
//
// v1 line (186/200, first commit): mayo-crust classic.
// Re-read holes confirmed: no cheese quantities (a stranger
// must guess the filling), "pressing lightly" can squeeze
// molten cheese out, mayo-outside is the crowd's trick, and
// no endpoint beyond colour.
//
// Revision 1 changes the mechanism to candidate C, frico
// skirt: 10g grated cheddar scattered in the pan under the
// sandwich crisps into a lacy skirt welded to the crust —
// memorable, visible, and not the mayo/lid motifs. Freed
// characters buy weighed filling (60g sharp cheddar for
// bite + 40g Gruyère for melt, both grated so they fuse
// before the crust over-browns) and asymmetric timing
// (4 min first side, 3 after flip, pan already hot).
//
// Revision 2 fixes rev1's cookability hole: cheddar scattered
// into a preheated pan scorches before thick sourdough toasts,
// so the skirt must start in a COLD pan and crisp in sync
// with the crust. "Thinly" caps the mayo (thick mayo fries
// greasy and steams), and "till ... crisps" replaces a
// purpose clause with the visible endpoint a cook checks.
// Final 196/200; every clause is quantity, timing, or trick.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const MAX_CHARACTERS = 200;
const LINE =
  'Mayo outsides of 2 thick sourdough slices thinly, fill 60g grated sharp cheddar + 40g Gruyère, set on 10g cheddar scattered in cold pan, cook low 4 min, flip 3 min, till a lacy frico skirt crisps.';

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
