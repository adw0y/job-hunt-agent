import type { Job } from './types';

/**
 * Which family a role belongs to, and how much this profile wants it.
 *
 * The user's ranking, given 2026-08-18 when asked whether on-site India roles should be
 * allowed beyond product: "prefer product most then strategy, growth, founder's office etc
 * then data/sde". So the answer was yes to all of them, WITH an order — which means the order
 * has to exist somewhere rather than being a preference nobody encoded.
 *
 * Two jobs, deliberately in one file:
 *  1. `categoryRank` orders the queue, so when a daily cap bites it bites on an SDE row and
 *     not on a product one.
 *  2. `categoryLabel` is interpolated into the outreach copy ("about Growth roles at X …
 *     regarding Growth internship opportunities"), which is why the labels are written the
 *     way a human would say them and not as slugs.
 */
export type JobCategory =
  | 'product'
  | 'founders-office'
  | 'consulting'
  | 'vc'
  | 'strategy'
  | 'growth'
  | 'product-analyst'
  | 'business-analyst'
  | 'data-analyst'
  | 'ai'
  | 'data'
  | 'engineering'
  | 'other';

/** Lower sorts first. Product leads; data and engineering come last but are still wanted. */
const RANK: Record<JobCategory, number> = {
  product: 0,
  'founders-office': 1,
  strategy: 1,
  growth: 1,
  // Added with the per-track templates. Ranked alongside strategy and founder's office rather
  // than above or below them, because the owner named consulting, VC, PM, startups and AI as
  // five buckets of equal interest and gave no order between them. If a daily cap ever starts
  // biting, this is the line to revisit — it decides which family gets dropped first.
  consulting: 1,
  vc: 1,
  // The analyst trio, in the order the user gave on 2026-08-18: "add product analyst then
  // bussiness analyst then data analyst". Three separate ranks rather than one shared rank,
  // because the order BETWEEN them was the whole point of naming all three.
  'product-analyst': 2,
  'business-analyst': 3,
  'data-analyst': 4,
  // Above generic data/engineering: the owner named "AI engineering" as its own bucket, which
  // is a stronger signal of interest than the blanket SWE admission it used to be folded into.
  ai: 2,
  data: 5,
  engineering: 5,
  other: 6,
};

/** How the category reads inside a sentence. Never a slug: this text is sent to people. */
const LABEL: Record<JobCategory, string> = {
  product: 'Product',
  'founders-office': "Founder's Office",
  consulting: 'Consulting',
  vc: 'Venture Capital',
  strategy: 'Strategy',
  growth: 'Growth',
  'product-analyst': 'Product Analyst',
  'business-analyst': 'Business Analyst',
  'data-analyst': 'Data Analyst',
  ai: 'AI',
  data: 'Data',
  engineering: 'Engineering',
  other: '',
};

/**
 * Ordered most-specific first. "Growth Product Manager" is a product role; "Founder's Office
 * (Growth)" is a founder's office role. Testing in preference order rather than scoring keeps
 * that decision readable and stable.
 */
const PATTERNS: Array<[JobCategory, RegExp]> = [
  // `generalist` belongs here, not in `other`. lib/filters.ts admits the word as a target role
  // but this file did not recognise it, so "Generalist Intern" resolved to `other` — ranked
  // last, labelled '' in the pitch copy, and given the fallback email instead of the
  // founder's-office one it is the clearest possible case for.
  ['founders-office', /\bfounder'?s? office\b|\bchief of staff\b|\bceo'?s? office\b|\boffice of the (ceo|founder)\b|\bgeneralist\b/i],
  /**
   * ⚠️ VC AND CONSULTING MUST BE TESTED BEFORE `strategy`, WHICH USED TO SWALLOW BOTH.
   *
   * The old `strategy` pattern ended `|\bventure|\bvc\b`, so every VC role resolved to
   * category `strategy` and was labelled "Strategy" in the pitch copy — meaning a cold email
   * to a fund said "regarding Strategy internship opportunities". Consulting was not
   * recognised at all and fell through to `strategy` or `other`.
   *
   * That was harmless while one template served every family. It stops being harmless the
   * moment the category chooses which email gets sent: a misfiled row now sends a fund the
   * consulting pitch, or sends a consultancy the VC one.
   */
  ['vc', /\bventure capital\b|\bvc\b|\bventures?\b|\bprivate equity\b|\binvestment (analyst|associate|banking|team|intern)\b|\bdeal (advisory|team)\b|\bm&a\b/i],
  ['consulting', /\bconsult(ing|ant|ancy)\b|\badvisory\b/i],
  // WARNING: THE ANALYST TRIO IS TESTED BEFORE THE BROAD FAMILIES, and that order is what
  // makes the ranking real. "Product Analyst" contains "product" and would otherwise score as
  // top-rank product; "Business Analyst" and "Data Analyst" would both collapse into `data`.
  // The user asked for these three in a specific order relative to each other, which can only
  // happen if they are recognised before the families that would swallow them.
  ['product-analyst', /\bproduct analyst\b|\bproduct analytics\b/i],
  ['business-analyst', /\bbusiness analyst\b|\bbiz analyst\b|\bbusiness analytics\b/i],
  ['data-analyst', /\bdata analyst\b|\bdata analytics\b/i],
  // ⚠️ BEFORE `ai`, DELIBERATELY. "AI Product Manager" is a PRODUCT role that happens to be
  // about AI, and it should get the product email, not the AI-engineering one. "AI Engineer"
  // carries no product signal and falls through to `ai` on the next line.
  ['product', /\bproduct\b|\bapm\b|\bassociate product\b/i],
  // ⚠️ BEFORE `data` AND `engineering`, BOTH OF WHICH USED TO CLAIM THESE TITLES. `data` ended
  // `|\bai\b|\bmachine learning\b|\bml\b` and `engineering` matches the word "Engineer", so
  // "AI Engineer" resolved to whichever came first and never to anything AI-specific.
  ['ai', /\bartificial intelligence\b|\bmachine learning\b|\bdeep learning\b|\bgen(erative)?[\s-]?ai\b|\bllm\b|\bnlp\b|\bcomputer vision\b|\bai\b|\bml\b/i],
  ['growth', /\bgrowth\b|\bgo-?to-?market\b|\bgtm\b|\bpartnerships?\b|\bmarketing\b/i],
  // `venture`/`vc` removed: owned by the `vc` category above. Leaving them here would have
  // made the outcome depend on which line was tested first, which is how the label bug started.
  ['strategy', /\bstrateg(y|ic)\b|\boperations?\b|\bops\b|\bbiz ops\b|\bprogram manager\b/i],
  ['data', /\bdata\b|\banalytics\b|\banalyst\b|\bbusiness intelligence\b/i],
  [
    'engineering',
    /\bengineer(ing)?\b|\bdeveloper\b|\bsoftware\b|\bsde\b|\bfull[- ]?stack\b|\bfront[- ]?end\b|\bback[- ]?end\b|\bdevops\b|\bqa\b/i,
  ],
];

export function categoryOf(title: string): JobCategory {
  for (const [cat, re] of PATTERNS) if (re.test(title)) return cat;
  return 'other';
}

export function categoryRank(title: string): number {
  return RANK[categoryOf(title)];
}

/**
 * The category as the outreach copy says it, or '' when the title does not resolve to one.
 *
 * The empty string matters: the pitch sentence degrades to "about roles at X" rather than
 * interpolating the word "Other", which is the same discipline `looksLikeRole` enforces one
 * layer up. Nothing invented ever reaches a real person's inbox.
 */
export function categoryLabel(title: string): string {
  return LABEL[categoryOf(title)];
}

/** Queue order: most-wanted category first, then freshest. */
export function byPreference(a: Job, b: Job): number {
  const r = categoryRank(a.title) - categoryRank(b.title);
  if (r !== 0) return r;
  return +new Date(b.postedAt) - +new Date(a.postedAt);
}
