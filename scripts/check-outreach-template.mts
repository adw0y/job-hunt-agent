/**
 * Spec check for the user's outreach template (lib/outreach-template.ts).
 * Costs NOTHING — no Gemini, no network. Run it freely:
 *   npx tsx scripts/check-outreach-template.mts
 */
import { ME, profileGaps, trackFor } from '../profile/me';
import { renderFunding, renderOutreachTemplate } from '../lib/outreach-template';
import type { FundingContact, FundingItem } from '../lib/types';

const base: FundingItem = {
  id: 'spec',
  company: 'Vaaree',
  amount: 'Rs 65 Cr',
  round: 'Series A',
  summary: 'Vaaree raised Rs 65 Cr Series A to expand AI and delivery.',
  url: 'https://example.test/vaaree',
  source: 'techcrunch',
  postedAt: new Date().toISOString(),
  status: 'new',
};

const contact = (name: string): FundingContact => ({
  id: 'spec',
  founders: [{ name, title: 'Co-founder' }],
  emails: [{ address: 'a@b.test', foundOn: 'spec' }],
  socials: [],
  foundAt: new Date().toISOString(),
  model: 'spec',
});

let bad = 0;
const check = (label: string, ok: boolean) => {
  if (!ok) {
    console.log(`✗ ${label}`);
    bad++;
  }
};

// --- the raise phrase must stay grammatical in all four combinations ---
check('amount+round', renderFunding({ amount: 'Rs 65 Cr', round: 'Series A' }) === 'Rs 65 Cr in its Series A');
check('amount only', renderFunding({ amount: '$2.6M', round: '' }) === '$2.6M');
check('round only', renderFunding({ amount: '', round: 'Seed' }) === 'its Seed');
check('neither', renderFunding({}) === 'funding');

// --- no founder name → no draft, rather than a degraded "Hi there" ---
check('no founder → null', renderOutreachTemplate(base, null) === null);
check('empty founders → null', renderOutreachTemplate(base, { ...contact('x'), founders: [] }) === null);

// --- first name only, titles stripped ---
const full = renderOutreachTemplate(base, contact('Garima Luthra'));
check('greets first name only', !!full && full.text.startsWith('Hi Garima,'));
check('does not use surname in greeting', !!full && !full.text.startsWith('Hi Garima Luthra'));
const dr = renderOutreachTemplate(base, contact('Dr. Chinmay Bhosale'));
check('strips honorific', !!dr && dr.text.startsWith('Hi Chinmay,'));

// --- the substance from profile/me.ts must survive VERBATIM ---
//
// ⚠️ THIS USED TO ASSERT ONE PERSON'S LITERAL SENTENCES ("4th-year student at IIT Kharagpur",
// "2,000+ sales signals/month"). That pinned the copy of whoever wrote the profile first and
// broke for everyone after them, which is precisely backwards: the property worth pinning is
// that the template reproduces the profile EXACTLY — no paraphrase, no truncation, no
// reordering — whatever the profile happens to say. Derived assertions survive a new owner;
// literal ones only survive their author.
const t = full!.text;

/**
 * ⚠️ AN UNFILLED PROFILE IS A SETUP STATE, NOT A CODE FAILURE, and it must not be reported as
 * one. Before this guard the suite failed on "long-form email survives" — the email was short
 * because there were no credentials to put in it — which reads as a broken template and sends
 * the reader into lib/, when the actual fix is to fill in profile/me.ts.
 *
 * The structural checks above still run either way. Only the checks that assume real content
 * are skipped, and the reason is printed.
 */
const gaps = profileGaps();
if (gaps.length > 0) {
  console.log(`\n⚠ profile/me.ts is not filled in yet — ${gaps.length} field(s) pending.`);
  console.log('  Skipping the checks that need real content. Fill it in and re-run.\n');
  for (const g of gaps.slice(0, 8)) console.log(`    · ${g}`);
  if (gaps.length > 8) console.log(`    · …and ${gaps.length - 8} more`);
  console.log(bad === 0 ? '\nTEMPLATE OK (profile pending)' : `\n${bad} CHECKS FAILED`);
  process.exit(bad === 0 ? 0 : 1);
}

// ⚠️ THE FOUNDER'S-OFFICE TRACK, NOT `ME.credentials`. Every recipient of this email is the
// founder of a startup that just raised, so lib/outreach-template.ts pins that track rather
// than reading the general set. Asserting the general set here would pass only while the two
// happened to agree, and would go quiet the moment the track was edited.
const FOUNDER = trackFor('founders-office');
for (const c of FOUNDER.credentials) {
  check(`credential survives verbatim: ${c.label}`, t.includes(`- ${c.label}: ${c.detail}`));
}
check('carries the intro', t.includes(FOUNDER.intro));
// The line that answers "can this person actually start?" — see ME.availability.
check('carries the availability line', t.includes(ME.availability.line));
for (const line of ME.signOff) {
  check(`sign-off line present: ${line}`, t.includes(line));
}

// Fixed copy that belongs to the template rather than the profile.
for (const phrase of [
  'Saw that Vaaree recently raised Rs 65 Cr in its Series A. Congratulations!',
  "I'm not looking for a narrowly defined role",
  'Would you be open to a quick 15-minute chat?',
]) {
  check(`contains: ${phrase.slice(0, 46)}`, t.includes(phrase));
}

check('subject is the users', (full!.subject ?? '') === 'Just saw the funding news, would love to help build!');
check('marked as template, not a model', full!.model === 'template:user-v1');
// The 320-char cap applied to the generated draft; this email is deliberately long.
check('long-form email survives', t.length > 900);
// The user asked for no em dashes anywhere: they read as machine-written copy.
check('no em or en dashes', !/[—–]/.test(t));
check('no unreplaced placeholders', !/\{\{|\}\}/.test(t) && !/\{\{/.test(full!.subject ?? ''));

console.log(`\n--- rendered (${t.length} chars) ---\n${t}`);
console.log(bad === 0 ? '\nALL GOOD' : `\n${bad} CHECKS FAILED`);
process.exit(bad === 0 ? 0 : 1);
