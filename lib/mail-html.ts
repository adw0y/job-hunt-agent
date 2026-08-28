import { ME, TODO, allCredentialLabels } from '@/profile/me';

/**
 * Bold the metrics and the labels in an outreach email.
 *
 * User's instruction 2026-08-09: "make the keywords and numbers in bold". That needs HTML,
 * so outreach now goes out as multipart: this HTML part plus the existing plain text as the
 * fallback. Sending HTML is not a step away from looking genuine — Gmail's own compose box
 * produces HTML with bold, so a plain-text-only message is the more unusual of the two. The
 * markup is kept to `<strong>` and `<br>` with no styling, no images and no tracking, which
 * is roughly what a person typing in Gmail actually sends.
 *
 * WHY DERIVED, NOT STORED. The draft's `text` stays the single source of truth. The
 * dashboard editor, "edited by hand", the copy button and the sent-draft record all keep
 * working untouched, and a hand-edited email gets its numbers bolded for free. Storing a
 * second HTML field would mean two representations that drift the moment anyone edits one.
 */

/** Escape a human-written string so it can sit inside the alternation below. */
const rx = (s: string) => s.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The names worth emphasising, taken from profile/me.ts rather than written out here.
 *
 * ⚠️ THIS USED TO BE A HARDCODED LIST OF ONE PERSON'S EMPLOYERS. Anyone forking the project
 * kept somebody else's companies in bold and their own in plain text — and the failure is
 * invisible, because the email still sends and still looks deliberate. Derived now, so a
 * credential added to the profile is emphasised without anyone remembering this file exists.
 *
 * Longest first: "Indian Institute of Technology" must win over any substring of itself, or
 * the alternation matches the short form and leaves the tail of the long one plain.
 */
const NAMES = [
  // ⚠️ ALL TRACKS, NOT JUST THE DEFAULT SET. This read `ME.credentials` alone until per-family
  // tracks existed, so a label appearing only in a track — "Harvard Business School" in the VC
  // email, "Rapido" in the consulting one — rendered plain while its neighbours were bold, in
  // the exact email where it was the leading claim.
  ...allCredentialLabels(),
  ME.education.shortName,
  ME.education.institution,
]
  .filter((s) => s && !s.startsWith(TODO))
  .sort((a, b) => b.length - a.length)
  .map(rx);

/** Matches the things worth emphasising, in ONE pass so matches can never overlap. */
const BOLD = new RegExp(
  [
    // Bullet labels: only when followed by a colon, so a label word in ordinary prose is
    // safe. Listed first so any digits in a label cannot be claimed by a number rule below.
    NAMES.length ? `(?:${NAMES.join('|')})(?=:)` : null,
    // The same names wherever else they appear in the body. All of them, or the one left
    // plain reads like an afterthought next to its bolded neighbours.
    NAMES.length ? NAMES.join('|') : null,
    // Money, including the Indian forms the funding line produces: ₹7.5L+, Rs 65 Cr, $12M.
    '(?:₹|\\$|£|€|Rs\\.?\\s?)\\s?\\d[\\d,.]*\\s?(?:Cr|crore|L|lakh|K|M|B|bn|mn)?\\+?',
    // Counts carrying a "+": 2,000+, 1,000+, 10k+.
    '\\d[\\d,]*(?:\\.\\d+)?\\s?(?:k|m|bn|mn)?\\+',
    // Percentages.
    '\\d+(?:\\.\\d+)?%',
    // Durations, which is where the concrete before/after claims live: 2 hours, 15 minutes.
    '\\d+(?:\\.\\d+)?[-\\s](?:hours?|hrs?|minutes?|mins?|days?|weeks?|months?|years?)\\b',
    // Bare counts. Two digits, so "14 cities" is emphasised like every other figure in the
    // bullets; single digits stay plain, which is what keeps "4th-year" and "0 to 1" clean.
    '\\d{2,}',
    // ⚠️ filter(Boolean) IS LOAD-BEARING. Both name rules above are null while the profile
    // carries no credentials, and a null joined into an alternation produces `||` — an empty
    // branch that matches the empty string at every position, which bolds the entire email.
  ]
    .filter(Boolean)
    .join('|'),
  'g'
);

export type Segment = { text: string; bold: boolean };

/**
 * Split text into bold and plain runs. Shared by the HTML builder and the dashboard, so what
 * a founder received and what the dashboard shows can never disagree about the emphasis.
 */
export function boldSegments(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(BOLD)) {
    const start = m.index;
    const end = start + m[0].length;
    // A match that occupies a whole line by itself is a signature or a heading, not
    // emphasis. Without this the college line under "Best, <name>" comes out bold, which
    // reads like a letterhead rather than someone signing off.
    const ownsTheLine =
      (start === 0 || text[start - 1] === '\n') && (end === text.length || text[end] === '\n');
    if (ownsTheLine) continue;

    if (start > last) out.push({ text: text.slice(last, start), bold: false });
    out.push({ text: m[0], bold: true });
    last = end;
  }
  if (last < text.length) out.push({ text: text.slice(last), bold: false });
  return out;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The HTML part of an outreach email. Escaping happens per segment and the tags are added
 * after, so a "<" in the body can never become markup.
 */
export function toHtml(text: string): string {
  const inner = boldSegments(text)
    .map((s) => (s.bold ? `<strong>${escapeHtml(s.text)}</strong>` : escapeHtml(s.text)))
    .join('')
    .replace(/\n/g, '<br>');
  return `<div>${inner}</div>`;
}
