/**
 * Per-family email tracks — free, no network, no model, no credits:
 *   npx tsx scripts/check-tracks.mts
 *
 * WHAT THIS FILE IS FOR. Since tracks exist, `categoryOf` no longer only decides queue order
 * and a label — it decides WHICH EMAIL A STRANGER RECEIVES. A misfiled row used to cost a
 * slightly-wrong word in one sentence; it now sends a VC fund the consulting pitch, or sends a
 * consultancy a paragraph about VLM pipelines. That is not a near miss, it is the wrong email.
 *
 * So four things are pinned here:
 *
 *  1. ROUTING. Every family the owner named reaches its own track, and the shared ones share
 *     deliberately rather than by accident.
 *  2. NO SILENT FALLBACK. A category with neither a track nor an alias quietly gets the generic
 *     email while looking like a decision. Four categories were in exactly that state before
 *     TRACK_ALIASES existed — including `strategy`, which is a large share of what the filters
 *     admit.
 *  3. THE TRACKS ARE ACTUALLY DIFFERENT. Two tracks sharing an intro means someone copied one
 *     and forgot to edit it, which is invisible in review and obvious to a recipient.
 *  4. THE COPY REACHES THE EMAIL INTACT, and is bold-able, and carries no em dashes.
 */
import { categoryOf, type JobCategory } from '../lib/job-category';
import { renderJobOutreach } from '../lib/job-outreach-template';
import { renderOutreachTemplate } from '../lib/outreach-template';
import { ME, TRACKS, allCredentialLabels, trackFor } from '../profile/me';
import type { FundingItem, Job, JobContact } from '../lib/types';

let failures = 0;
const check = (ok: boolean, label: string, detail = '') => {
  if (!ok) {
    failures += 1;
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`);
  } else {
    console.log(`  ✓ ${label}`);
  }
};

/** Which named track a resolved track object is, by identity of its intro. */
const introToTrack = new Map<string, string>();
for (const [k, v] of Object.entries(TRACKS)) if (v) introToTrack.set(v.intro, k);
const trackNameFor = (title: string): string =>
  introToTrack.get(trackFor(categoryOf(title)).intro) ?? '(default)';

console.log('\n--- 1. routing: every family reaches its own email ---');
const ROUTES: Array<[string, string]> = [
  // Product. "AI Product Manager" is the one that matters: it carries an AI signal but is a
  // product role, and `product` is tested before `ai` precisely so it lands here.
  ['Product Management Intern', 'product'],
  ['Associate Product Manager', 'product'],
  ['AI Product Manager', 'product'],
  ['Product Analyst Intern', 'product'],

  // Consulting, and the families the owner asked to share it.
  ['Strategy Consulting Intern', 'consulting'],
  ['Management Consultant Intern', 'consulting'],
  ['Strategy Intern', 'consulting'],
  ['Business Operations Intern', 'consulting'],
  ['Operations Intern', 'consulting'],
  ['Program Manager Intern', 'consulting'],
  ['Business Analyst Intern', 'consulting'],

  // VC. Every one of these resolved to `strategy` before the `vc` category existed, so every
  // one of them would have been sent the consulting email.
  ['Venture Capital Intern', 'vc'],
  ['VC Analyst Intern', 'vc'],
  ['Investment Analyst Intern', 'vc'],
  ['Private Equity Intern', 'vc'],
  ['M&A Intern', 'vc'],
  ['Deal Advisory Intern', 'vc'],

  // Startup / founder's office.
  ["Founder's Office Intern", 'founders-office'],
  ['Chief of Staff', 'founders-office'],
  ["CEO's Office Intern", 'founders-office'],
  ['Generalist Intern', 'founders-office'],

  // AI engineering, distinct from general software.
  ['AI Engineer Intern', 'ai'],
  ['Machine Learning Engineer Intern', 'ai'],
  ['GenAI Intern', 'ai'],
  ['LLM Engineer', 'ai'],
  ['Computer Vision Intern', 'ai'],

  ['Data Analyst Intern', 'data'],
  ['Data Science Intern', 'data'],
  ['Analytics Intern', 'data'],

  ['Growth Intern', 'growth'],
  ['GTM Intern', 'growth'],
  ['Partnerships Intern', 'growth'],

  ['Software Engineer Intern', 'engineering'],
  ['Backend Developer Intern', 'engineering'],
  ['SDE Intern', 'engineering'],
];
for (const [title, expected] of ROUTES) {
  const got = trackNameFor(title);
  check(got === expected, `${title} → ${expected}`, got === expected ? '' : `got ${got}`);
}

console.log('\n--- 2. an unresolved title gets the general email, not a guess ---');
// A LinkedIn post headline is not a job title, and this is the common case rather than the
// exotic one. Guessing a family from it would confidently send the wrong email.
check(trackNameFor('We are hiring for our team!') === '(default)', 'a post headline → default');
check(trackNameFor('Out of Stealth! We raised $3.1M') === '(default)', 'a funding headline → default');
check(
  trackFor('other').intro === ME.intro,
  'the default track is ME.intro/ME.credentials',
  'so the fallback is the general-purpose pitch, not an empty email'
);

console.log('\n--- 3. no category silently falls through ---');
// ⚠️ THE ONE CHECK THAT CANNOT BE WRITTEN AS A ROUTE TABLE. A category added to
// lib/job-category.ts with no track and no alias gets the generic email and nothing anywhere
// says so. This enumerates the categories and demands each one be a deliberate decision.
const ALL: JobCategory[] = [
  'product', 'founders-office', 'consulting', 'vc', 'strategy', 'growth',
  'product-analyst', 'business-analyst', 'data-analyst', 'ai', 'data', 'engineering',
];
for (const cat of ALL) {
  const resolved = introToTrack.get(trackFor(cat).intro);
  check(Boolean(resolved), `category "${cat}" resolves to a track`, resolved ? '' : 'falls back to generic');
}

console.log('\n--- 4. the tracks are actually different from each other ---');
const intros = Object.values(TRACKS).map((t) => t!.intro);
check(new Set(intros).size === intros.length, 'no two tracks share an intro');
const firstBullets = Object.values(TRACKS).map((t) => t!.credentials[0]!.detail);
check(new Set(firstBullets).size === firstBullets.length, 'no two tracks open on the same bullet');
for (const [name, t] of Object.entries(TRACKS)) {
  check((t!.credentials.length ?? 0) >= 4, `${name}: at least 4 credentials`);
  check((t!.credentials.length ?? 0) <= 6, `${name}: at most 6 credentials`, 'past six nobody reads them');
}

console.log('\n--- 5. the copy reaches the email intact ---');
const contact: JobContact = {
  id: 'j1', people: [{ name: 'Ananya Rao' }],
  emails: [{ address: 'a@acme.com', foundOn: 'the job post itself', person: 'Ananya Rao' }],
  foundAt: new Date().toISOString(), model: 'post',
};
const jobFor = (title: string): Job => ({
  id: 'j1', source: 'linkedin', title, company: 'Acme', location: 'Remote',
  url: 'https://x.test', postedAt: new Date(), tags: [],
});
for (const [title, expected] of [['Venture Capital Intern', 'vc'], ['AI Engineer Intern', 'ai'], ['Strategy Intern', 'consulting']] as const) {
  const text = renderJobOutreach(jobFor(title), contact)?.text ?? '';
  const track = TRACKS[expected as JobCategory]!;
  check(text.includes(track.intro), `${expected}: intro reaches the email`);
  for (const c of track.credentials) {
    check(text.includes(`- ${c.label}: ${c.detail}`), `${expected}: "${c.label}" verbatim`);
  }
  check(text.includes(ME.availability.line), `${expected}: availability line present`);
}

console.log('\n--- 6. founder outreach uses the founder\'s-office track ---');
// Every recipient of the funding email is by definition a founder, so this one never varies.
// It read ME.credentials until tracks existed, which sent founders the general-purpose set.
const funding: FundingItem = {
  id: 'f1', company: 'Vaaree', amount: 'Rs 65 Cr', round: 'Series A',
  summary: 's', url: 'https://x.test', source: 'techcrunch',
  postedAt: new Date().toISOString(), status: 'new',
};
const founderText = renderOutreachTemplate(funding, {
  id: 'f1', founders: [{ name: 'Garima Luthra', title: 'Co-founder' }],
  emails: [], socials: [], foundAt: new Date().toISOString(), model: 's',
})?.text ?? '';
const fo = TRACKS['founders-office']!;
check(founderText.includes(fo.intro), 'the founder email uses the founder\'s-office intro');
for (const c of fo.credentials) {
  check(founderText.includes(`- ${c.label}: ${c.detail}`), `founder email: "${c.label}" verbatim`);
}

console.log('\n--- 7. every track label can be bolded ---');
// lib/mail-html.ts derives its bold list from allCredentialLabels(). A label missing from it
// renders plain while its neighbours are bold, in the email where it is the leading claim.
const labels = new Set(allCredentialLabels());
for (const [name, t] of Object.entries(TRACKS)) {
  for (const c of t!.credentials) {
    check(labels.has(c.label), `${name}: "${c.label}" is in the bold list`);
  }
}

console.log('\n--- 8. house style ---');
// Standing rule: no em or en dashes anywhere in outgoing copy. They are a common tell for
// machine-written text, and the whole point of these emails is that a person wrote them.
for (const [name, t] of Object.entries(TRACKS)) {
  const all = [t!.intro, ...t!.credentials.map((c) => `${c.label}: ${c.detail}`)].join(' ');
  check(!/[—–]/.test(all), `${name}: no em or en dashes`);
  check(!/\{\{|\}\}/.test(all), `${name}: no unreplaced placeholders`);
  for (const c of t!.credentials) {
    check(c.detail.length <= 190, `${name}: "${c.label}" fits one line`, `${c.detail.length} chars`);
  }
}

console.log(`\n${failures === 0 ? 'ALL GOOD' : `${failures} FAILURE(S) — do not deploy`}`);
process.exit(failures === 0 ? 0 : 1);
