import { ME, trackFor } from '@/profile/me';
import type { FundingContact, FundingItem, FundingOutreach } from './types';

/**
 * Your own outreach email. String interpolation, never a model.
 *
 * WHY THIS IS A TEMPLATE AND NOT A PROMPT:
 *  - It costs NOTHING. Drafting was 1 Gemini call per row against a 20/day/project quota;
 *    this is string interpolation, so every row in the queue can be drafted instantly and
 *    the quota goes to contact extraction, which actually needs a model.
 *  - It cannot drift. The LLM version invented its own figures run to run, overstating a
 *    real project's numbers by 5x in copy that went to founders. A candidate's own numbers
 *    must not be paraphrased by a model. See the warning at the top of profile/me.ts.
 *  - The 320-char cap does not apply here. That existed to keep a generated message short;
 *    this is a deliberate long-form email the user wrote.
 *
 * Only three fields vary: the founder's first name, the company, and the raise.
 */

/** Founder outreach always speaks to a founder, so the family never varies. */
const FOUNDER_TRACK = trackFor('founders-office');

const SUBJECT = 'Just saw the funding news, would love to help build!';

/**
 * Suffix on `FundingOutreach.model` marking a draft a human edited on the dashboard.
 *
 * Load-bearing: `?action=template-drafts` rewrites drafts in bulk from this template, so
 * without the flag one bulk run would silently destroy every hand-edit. That action skips
 * anything carrying it.
 *
 * It lives here rather than in lib/actions.ts because that file is `'use server'`, and
 * Next.js only permits async function exports from a server-actions module — a plain
 * `export const` there fails the build.
 */
export const EDITED_MODEL_SUFFIX = '+edited';

/** Has this draft been hand-edited, and so must survive a bulk re-draft? */
export function isEditedDraft(model: string): boolean {
  return model.endsWith(EDITED_MODEL_SUFFIX);
}

/**
 * How the raise reads inside "recently raised ___". Both fields are optional on a
 * FundingItem, and the sentence has to stay grammatical in all four combinations — an empty
 * `{{Funding}}` would otherwise produce "recently raised  — congratulations!".
 */
export function renderFunding(item: Pick<FundingItem, 'amount' | 'round'>): string {
  const amount = item.amount?.trim();
  const round = item.round?.trim();
  if (amount && round) {
    // "Rs 65 Cr" + "Series A" → "Rs 65 Cr in its Series A"; avoid "Rs 65 Cr Series A round".
    return `${amount} in its ${round}`;
  }
  if (amount) return amount;
  if (round) return `its ${round}`;
  return 'funding';
}

/** First name only — "Hi Garima", never "Hi Garima Luthra". */
export function firstName(full: string): string {
  const cleaned = full.trim().replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, '');
  return cleaned.split(/\s+/)[0] ?? cleaned;
}

/**
 * Build the email. Returns null when there is no founder name: the template opens "Hi
 * {{Name}}," and a cold email that opens "Hi there" to a founder is worse than not sending
 * — so the caller is told to leave the row alone rather than being handed a degraded draft.
 */
export function renderOutreachTemplate(
  item: FundingItem,
  contact?: FundingContact | null
): FundingOutreach | null {
  const founder = contact?.founders[0]?.name;
  if (!founder) return null;

  const text = [
    `Hi ${firstName(founder)},`,
    '',
    // No em dashes anywhere in this email (user's instruction 2026-08-08). Both were mine,
    // added when fixing the source text's punctuation — a full stop and a comma read more
    // naturally here anyway, and em dashes are a common tell for machine-written copy.
    `Saw that ${item.company} recently raised ${renderFunding(item)}. Congratulations! It's an exciting stage to be at, and I'd love to explore whether I could be useful as you scale.`,
    '',
    // ⚠️ THE FOUNDER'S-OFFICE TRACK, NOT THE DEFAULT SET. Every recipient of this email is by
    // definition the founder of a startup that just raised, and the ask below is explicitly a
    // generalist one ("give me a messy problem"). Sending them the product or data bullets
    // would answer a question they did not ask.
    FOUNDER_TRACK.intro,
    '',
    "A few things I've built/worked on:",
    '',
    ...FOUNDER_TRACK.credentials.map((c) => `- ${c.label}: ${c.detail}`),
    '',
    // ⚠️ REWRITTEN FOR VOICE. This read "Give me a messy problem, and I'll figure it out" —
    // inherited verbatim from the upstream project's owner, and swaggering in a way this one
    // is not. `my-wiki/wiki/sources/about_me.md` specifies a warm, even-keeled register where
    // excitement runs inward and unearned authority is the cardinal sin.
    "I'm not looking for a narrowly defined role. The problems that are still undefined are the ones I would rather work on.",
    '',
    // ⚠️ THE AVAILABILITY LINE IS NOT OPTIONAL POLISH. A founder reading an unsolicited note
    // from a student has one disqualifying question — "can they actually start?" — and an
    // unanswered question gets the pessimistic answer for free. The upstream project omitted
    // this entirely. See ME.availability.
    ME.availability.line,
    '',
    "With the recent funding, I imagine there's a lot on your plate, and I'd love to take one or two things off it.",
    '',
    'Would you be open to a quick 15-minute chat?',
    '',
    'Best,',
    ...ME.signOff,
  ].join('\n');

  return {
    id: item.id,
    text,
    angle: "generalist / founder's office",
    subject: SUBJECT,
    generatedAt: new Date().toISOString(),
    // Recorded so a reader can tell at a glance that no model wrote this, and so the
    // dashboard can distinguish template drafts from any legacy LLM ones.
    model: 'template:user-v1',
  };
}
