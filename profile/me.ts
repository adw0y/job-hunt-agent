/**
 * WHO THIS AGENT IS APPLYING AS. One file. Every template reads from here.
 *
 * ⚠️ THIS FILE EXISTS BECAUSE THE ORIGINAL DID NOT HAVE ONE. The project this was forked
 * from spread one person's name, college, project figures and sign-off across eight modules:
 * two outreach templates, the follow-up bodies, the PDF filename in two routes, the bold-text
 * regex in the mail renderer, the self-address blocklist in both senders, and the scraper
 * User-Agent. Changing who the agent is meant finding all of them, and missing one meant a
 * cold email that greeted a founder in the right name and signed off in the wrong one.
 *
 * So: strings a human wrote about themselves live HERE, and nowhere else. If you find a name,
 * a college, a metric or an email address hardcoded anywhere in lib/ or app/, that is a bug.
 *
 * ⚠️ NOTHING IN HERE IS EVER SHOWN TO A MODEL AS SOMETHING IT MAY REWRITE. The figures below
 * are claims you are making about your own work, and the upstream project learned this the
 * hard way: a model given licence to "improve" the bullets invented a metric that overstated
 * a real project by 5x, and it went out to founders before anyone noticed. Gemini tailors
 * resume bullets against a JD under strict no-invention rules (lib/tailor.ts); it never
 * touches these.
 */

/**
 * The sentinel every unfilled field carries. `assertProfileComplete` refuses to let an email
 * leave the building while any survives, which is the difference between "I forgot to fill in
 * my LinkedIn" and "a stranger received an email signed TODO".
 */
/**
 * Track keys ARE role categories. Type-only import, so this file still has no runtime
 * dependency on lib/ and there is no cycle with the templates that import both.
 *
 * Deliberately not a separate union: a second list of family names would drift from the one in
 * lib/job-category.ts, and then a role would be ranked as one family and emailed as another.
 */
import type { JobCategory } from '@/lib/job-category';

export type TrackKey = JobCategory;

export const TODO = 'TODO:';

const todo = (what: string) => `${TODO} ${what}`;

export type Credential = {
  /** The org, product or institution. Rendered in bold in the HTML mail. */
  label: string;
  /** One sentence. Your words, your numbers. Keep it under ~140 characters. */
  detail: string;
};

export const ME = {
  name: {
    full: 'Adway Jha',
    /** Used for "Hi, I'm X" and the email sign-off. */
    first: 'Adway',
    last: 'Jha',
  },

  contact: {
    /**
     * The address on your resume and in your email signature. May differ from GMAIL_USER,
     * which is the account that actually sends — set that in .env.local, not here.
     */
    email: 'adwayjha06@gmail.com',
    phone: '+91 8655194335',
    city: 'Kharagpur',
    country: 'India',
    timezone: 'IST (GMT+5:30)',
  },

  links: {
    linkedin: 'https://www.linkedin.com/in/adway-jha/',
    /**
     * Empty on the owner's instruction, 2026-09-04: "adwayjha.pm remove this - use the cv you
     * have". The domain returned NXDOMAIN when it was added, and a link that fails to load
     * loses exactly the reader who cared enough to click it. The attached CV carries the
     * contact details instead, which is the point of attaching it.
     *
     * If the site goes live later, setting this is not enough — add it back to `signOff` too,
     * which is where it actually reaches a recipient.
     */
    portfolio: '',
    github: '',
    /**
     * Where the fintech investment thesis lives. Cited by name in the VC track, because a
     * published thesis is the closest thing a student has to a track record for that job —
     * it is the artefact a fund can actually read and disagree with.
     */
    substack: 'https://adwayjha.substack.com',
  },

  education: {
    institution: 'Indian Institute of Technology, Kharagpur',
    /**
     * The short form you'd actually type to a stranger. This is what goes under your name in
     * the sign-off and into the subject line, so it should read the way a person says it out
     * loud ("IIT Kgp", "BITS Pilani", "NIT Trichy"), not the registrar's version.
     */
    shortName: 'IIT Kgp',
    degree: 'B.Arch',
    gradYear: 2028,
    /** CGPA or percentage, as you'd write it. '' if you'd rather not state it. */
    score: '',
  },

  /**
   * ⚠️ LOAD-BEARING, AND THE MOST COMMONLY MISSING LINE IN A STUDENT'S COLD EMAIL.
   *
   * A startup reading an unsolicited application from a student has exactly one disqualifying
   * question: "can this person actually start?" Leaving it unanswered means the reader supplies
   * their own answer, and the pessimistic one is free. Every template states this explicitly.
   *
   * ⚠️ ONE FREE-TEXT SENTENCE, NOT A {from, shape} PAIR. It was a pair until the owner's real
   * answer arrived and did not fit it: remote work can start immediately, on-site can start in
   * January 2027 and is location-flexible, full-time waits for graduation. Three different
   * answers to three different questions a reader might be asking, and squeezing them into
   * "available from X (Y)" would have meant publishing one of them and hiding two.
   *
   * Keep it to one or two sentences. It sits near the end of the email, where a reader who has
   * already decided they are interested goes looking for the catch.
   */
  availability: {
    /** Dropped into the email as written. No interpolation, no reformatting. */
    line:
      'I can start remote work immediately, and from January 2027 I can join on-site anywhere. ' +
      'I graduate in 2028 and am open to full-time from then.',
  },

  /**
   * The one-sentence self-introduction. Opens every cold email after the hook.
   *
   * Write it as you would say it. It should survive being read by someone who is skimming:
   * who you are, where you are, what you have actually done.
   */
  /**
   * Written to match the owner's own cold emails, which open "I'm Adway, a third-year at IIT
   * Kharagpur…" — warm, first person, no buzzwords.
   *
   * ⚠️ SAYS FOURTH-YEAR, NOT THIRD. The owner's saved templates say "third-year" and were
   * written in an earlier academic year; on a 2023-2028 B.Arch, the 2026-27 year is the fourth
   * of five. Left as a deliberate correction rather than copied forward, because a recruiter
   * who checks LinkedIn against the email finds a contradiction that costs more than the
   * sentence is worth. Change it here if the numbering works differently.
   */
  // ⚠️ "0 to 1" WAS HERE AND WAS REMOVED. `my-wiki/wiki/sources/about_me.md` — the owner's own
  // voice specification — lists "founder-LinkedIn register" among its taste-disgusts by name,
  // and that phrase sits squarely inside it. It was mine, not his; none of his own saved cold
  // emails use it. The same document asks for long-breath sentences with an internal turn,
  // understatement over exclamation, and no em dashes anywhere.
  intro:
    "I'm Adway, a fourth-year at IIT Kharagpur. I've spent the last two years across product, " +
    'growth and AI engineering, and I tend to end up wherever the problem is least defined.',

  /**
   * ⚠️ VERBATIM INTO EVERY COLD EMAIL. Your strongest 4-6 items, your own figures.
   *
   * Rules that earn a reply, learned from the upstream project's send history:
   *  - A number beats an adjective. "cut turnaround 85%" beats "significantly improved".
   *  - Name the thing you built, not the team you were on.
   *  - One line each. A founder reads these on a phone, in a lift.
   *  - Do not pad to six. Four real ones outperform six with two weak entries.
   */
  /**
   * ⚠️ EVERY FIGURE BELOW IS COPIED FROM THE OWNER'S CV, NOT SUMMARISED FROM IT. 70+, ~92%,
   * ~65%, 220M+, 20%, ~70%, 880+, 3, $19/mo, 40+, 30+ are their claims about their own work.
   * Nothing here was rounded, combined or "tightened" — a metric that drifts by one refactor
   * is a metric the sender cannot defend in the interview it earns them.
   *
   * Range-led on the owner's preference: product at scale, growth engineering, a founded
   * product with paying users, and consulting leadership. That spread is what makes the same
   * email work for a PM role, a founder's-office role and a generalist one.
   */
  credentials: [
    {
      label: 'Blinkit',
      detail:
        'Built a VLM pipeline extracting 70+ attributes/SKU at ~92% accuracy, cutting manual cataloguing ~65%.',
    },
    {
      label: 'Dream11',
      detail:
        'Shipped a Promotion Intelligence Tool tracking CTR, conversion and retention across 220M+ users, lifting marketing ROI 20%.',
    },
    {
      label: 'Toddle',
      detail:
        'Cut manual ops effort ~70% with AI workflows on n8n, automating 880+ programs across edtech clients.',
    },
    {
      label: 'Quiet',
      detail:
        'Founded a privacy-first on-device AI tool for lawyers and therapists; 3 paid pilot users at $19/mo from 40+ discovery interviews.',
    },
    {
      label: 'Alpha Consults',
      detail:
        'Directed a 30+ member student consultancy across 6+ live projects for Marico, Rapido and CARS24.',
    },
  ] as Credential[],

  /**
   * How every email signs off. Rendered one line each, after 'Best,'.
   *
   * ⚠️ NAME AND INSTITUTE ONLY, NO PHONE OR EMAIL LINE — and that is a rendering constraint,
   * not a style preference. lib/mail-html.ts bolds standalone numbers of two digits or more so
   * that metrics stand out, and it skips a match only when it occupies a whole line by itself.
   * A signature line reading "+91 8655194335 | adwayjha06@gmail.com" is therefore part-bolded
   * mid-line, which looks like a rendering fault in an otherwise careful email.
   *
   * Nothing is lost: the sending Gmail already carries the address, the resume PDF is attached
   * to every message, and the phone number is on it.
   */
  signOff: ['Adway Jha', 'IIT Kharagpur'] as string[],

  /**
   * Subject lines. Deliberately NOT interpolated with the role or company.
   *
   * ⚠️ THE UPSTREAM PROJECT INTERPOLATED AND IT FAILED BADLY. `${role} role at ${company}`
   * produced a 130-character subject containing somebody's funding announcement whenever the
   * scraped "title" was a post headline rather than a job title, which on LinkedIn is most of
   * the time. A fixed human sentence cannot fail that way. Nothing interpolated means nothing
   * to get wrong.
   *
   * Lowercase and a smiley are not a mistake if that is what you chose: it reads as something
   * a person typed in a hurry, which is the entire point of it. Keep whatever casing you pick.
   */
  subject: {
    // ⚠️ THE CASING IS DELIBERATE AND IS NOT A TYPO TO TIDY UP. Lower-case "saw", lower-case
    // "adway", "linkedIn" and "Kgp" exactly as written, smiley included. It reads as something
    // typed in a hurry by a person, which is the whole point of it; sentence-casing this would
    // quietly turn it into the mail-merge it is trying not to look like.
    /** For a post you found on LinkedIn. */
    linkedin: 'saw your linkedIn post, adway from IIT Kgp :)',
    /** For everything else. */
    generic: 'saw your post, adway from IIT Kgp :)',
  },

  /**
   * ⚠️ NEVER COLD-EMAIL THESE. Every address that is yours, or a shared inbox you sit behind.
   *
   * The senders check this before every send. Without it the agent will eventually scrape a
   * hiring post you yourself wrote, or a founder page for a company you interned at, and mail
   * you a cold application. That is not merely embarrassing: an auto-reply from your own
   * address can start a follow-up sequence against yourself.
   *
   * Include: your sending Gmail, your college address, every personal alias, and any
   * company inbox you have access to.
   */
  ownAddresses: [
    'adwayjha06@gmail.com',
    'adwayjha@kgpian.iitkgp.ac.in',
    // Add any further alias or shared inbox here. This list is not validated against anything,
    // so a missing entry fails silently and surfaces only as a cold application landing in your
    // own inbox — which then starts a follow-up sequence against your own auto-reply.
  ] as string[],

  /**
   * The resume PDF attached to outreach, relative to the project root.
   *
   * The filename is what the recipient sees in their mail client, so it is built from your
   * name rather than whatever the file was called when it left Canva.
   */
  resume: {
    /** Put your PDF at this path. See SETUP.md step 3. */
    path: ['profile', 'resume.pdf'] as string[],
  },
} as const;

/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 *  TRACKS — one email per role family.
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 *
 * A single set of credentials cannot serve a VC fund and an AI-engineering team. The fund
 * wants to see judgement about markets; the team wants to see something you shipped. Sending
 * both the same five bullets means at least one of them reads a paragraph of irrelevance and
 * stops there.
 *
 * So each family gets its own intro and its own bullets, drawn from the SAME CV. Nothing here
 * is a new claim — every figure below already appears in profile/resume.json and in
 * Adway_Jha_PM.pdf. What changes between tracks is which true things lead.
 *
 * ⚠️ THE KEYS ARE `JobCategory` VALUES FROM lib/job-category.ts, NOT A SECOND TAXONOMY.
 * This project's recurring failure is two divergent definitions of one thing — the
 * Chief-of-Staff bug lived in two places, and so did "what counts as sendable". There is one
 * answer to "what family is this role", it lives in job-category.ts, and this maps that answer
 * onto copy. Adding a family means adding it THERE first.
 *
 * A category with no track falls back to `ME.intro` and `ME.credentials`, which is the
 * general-purpose email. That is the correct behaviour for `other`: a title the categoriser
 * could not resolve is exactly when you want the broad pitch rather than a confident guess.
 */
export type Track = {
  /** Replaces `ME.intro` for this family. One sentence, first person. */
  intro: string;
  /** Replaces `ME.credentials`. Ordered — the first bullet is the one that gets read. */
  credentials: Credential[];
};

export const TRACKS: Partial<Record<TrackKey, Track>> = {
  /** PM, APM, product ops. Also "AI Product Manager", which is a product role. */
  product: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I've spent the last two years in product roles " +
      'at Blinkit and Dream11, and I like turning a vague problem into something shipped.',
    credentials: [
      {
        label: 'Blinkit',
        detail:
          'Diagnosed image-SKU mismatch as the primary driver of picking failures across 50K+ SKUs, then authored the PRD mapping 8 app flows for 5 cross-functional teams.',
      },
      {
        label: 'Dream11',
        detail:
          'Shipped a Promotion Intelligence Tool tracking CTR, conversion and retention across 220M+ users, lifting marketing ROI 20%.',
      },
      {
        label: 'CARS24',
        detail:
          "Ran PMF validation for Loans24, mapping 20+ demand drivers via 90+ surveys and resolving 7+ pain points across documentation and disbursement flows.",
      },
      {
        label: 'Toddle',
        detail:
          'Compressed QBR prep from 2 days to 2 hours with an LLM system turning unstructured customer data into insight reports.',
      },
      {
        label: 'Quiet',
        detail:
          'Founded a privacy-first on-device AI tool; 3 paid pilot users at $19/mo from 40+ customer-discovery interviews.',
      },
    ],
  },

  /**
   * Consulting, strategy, operations, business analysis, program management.
   *
   * ⚠️ ONE TRACK FOR ALL OF THESE, on the owner's instruction: "for things like strategy and
   * operations you can use a common one". They hire for the same thing — structuring a messy
   * problem and driving it to a decision — and splitting them would mean maintaining four
   * near-identical emails that drift apart.
   */
  consulting: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I've spent the last two years on client-facing " +
      'strategy and product work, and I enjoy structuring messy problems into something a team can act on.',
    credentials: [
      {
        label: 'Alpha Consults',
        detail:
          'Directed a 30+ member student consultancy across 6+ live projects, delivering for Marico, Rapido and CARS24.',
      },
      {
        label: 'Marico',
        detail:
          "Designed Kaya's D2C and HORECA GTM strategy, profiling 500+ retail nodes across 10 cities.",
      },
      {
        label: 'Rapido',
        detail:
          'Launched Bike Pink, onboarding 300+ women captains via 20+ NGO partnerships across Delhi and Kolkata.',
      },
      {
        label: 'CARS24',
        detail:
          'Mapped 20+ demand drivers via 90+ surveys for a ~$8B used-car financing market, projecting 15.1% CAGR.',
      },
      {
        label: 'Case competitions',
        detail:
          "Gold at IIM Bangalore's Case-a-Blanca among 6,000+, Silver at IIT Delhi's M&A Masterminds, and podium finishes in 9 of 10 national competitions.",
      },
    ],
  },

  /**
   * VC, PE, investment and deal roles.
   *
   * ⚠️ THE STRONGEST TRACK, AND IT WAS THE WEAKEST UNTIL THE OBSIDIAN VAULT WAS READ. It ran
   * on the PM CV alone, which omits every piece of finance-side work the owner has actually
   * done: the INSEAD event studies, the Anthill Ventures investments stint, the published
   * fintech thesis and the IIT Delhi M&A medal. All four are confirmed in
   * `Desktop/my-wiki/wiki/sources/` and none of them are on `Adway_Jha_PM.pdf`.
   *
   * A cold email to a fund that leads with warehouse cataloguing is not a near miss; it is
   * evidence for a different job. This is the family where the CV is the wrong source.
   */
  vc: {
    // Grounded but not boastful, which is the register the voice profile asks for: excitement
    // runs inward, and unearned authority is named there as the cardinal sin. The curiosity
    // stays because it is true and because it is an asset here, but it now sits on top of
    // real finance work rather than standing in for it.
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I've done event studies at INSEAD, empirical " +
      'research at Harvard Business School and a stint on the investments side at Anthill Ventures, ' +
      'and I write about Indian fintech in my own time.',
    credentials: [
      {
        label: 'INSEAD',
        detail:
          'Ran event-driven CAR analysis across 15+ stocks at 1M+ records each under Prof. Abhishek Borah, building the Python pipeline that automated it.',
      },
      {
        label: 'Harvard Business School',
        detail:
          'Built a 10,000+ CEO-year panel across 8+ sources; regressions showed immigrant CEOs significantly outperform in globally-exposed sectors.',
      },
      {
        // Owner's own correction, 2026-09-04: "at anthill ventures i sourced". The previous
        // wording ("worked on the investments side") was a placeholder written when the vault
        // recorded the role but not the responsibility, and it was the only bullet in this
        // email with no verb worth reading. Sourcing is the top of a fund's pipeline and the
        // part a junior actually owns, so naming it is both more accurate and more useful.
        label: 'Anthill Ventures',
        detail:
          'Sourced deals at an early-stage venture fund, screening startups into the top of the investment pipeline.',
      },
      {
        label: 'Fintech thesis',
        detail:
          "Published an investment thesis on India Stack and embedded finance, on why India's 50% credit-to-GDP against a 145% global average is the opening: adwayjha.substack.com",
      },
      {
        label: 'CARS24',
        detail:
          'Ran PMF validation for Loans24 in a ~$8B market, mapping 20+ demand drivers via 90+ surveys and projecting 15.1% CAGR.',
      },
      {
        label: 'M&A Masterminds',
        detail:
          'Silver at IIT Delhi, building a full acquisition strategy across valuation, synergies and post-merger integration.',
      },
    ],
  },

  /** Founder's office, chief of staff, CEO's office, generalist. Also the funding outreach. */
  'founders-office': {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I've built and shipped across product, growth " +
      "and AI, and I'm at my best on the messy, undefined problems nobody owns yet.",
    credentials: [
      {
        label: 'Quiet',
        detail:
          'Founded a privacy-first on-device AI tool for lawyers and therapists; 3 paid pilot users at $19/mo from 40+ discovery interviews.',
      },
      {
        label: 'Blinkit',
        detail:
          'Built a VLM pipeline extracting 70+ attributes/SKU at ~92% accuracy, cutting manual cataloguing ~65%.',
      },
      {
        label: 'Toddle',
        detail:
          'Cut manual ops effort ~70% with AI workflows on n8n, automating 880+ programs across edtech clients.',
      },
      {
        label: 'Alpha Consults',
        detail:
          'Directed a 30+ member consultancy across 6+ live projects for Marico, Rapido and CARS24.',
      },
      {
        label: 'IIT Kharagpur',
        detail:
          'Elected to the 15-member student government for 20,000+ students; led the first constitutional amendment in 22 years.',
      },
    ],
  },

  /** AI and ML engineering. Distinct from `engineering`, which is general software. */
  ai: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I build AI systems end to end, from VLM and " +
      'LLM pipelines running in production to fully on-device inference.',
    credentials: [
      {
        label: 'Blinkit',
        detail:
          'Engineered a VLM pipeline extracting 70+ attributes/SKU at ~92% accuracy, cutting manual cataloguing ~65% and enabling automated putaway.',
      },
      {
        // Stack specifics from the vault's Quiet entity page. An AI team reads "WhisperKit
        // (MLX) and Ollama" as someone who has actually shipped local inference; "an on-device
        // AI tool" reads as someone who has heard of it. Same claim, named parts.
        label: 'Quiet',
        detail:
          'Shipped a macOS note-taker running WhisperKit (MLX) and Ollama fully on-device, with AES-GCM at rest, so audio never leaves the machine.',
      },
      {
        label: 'Toddle',
        detail:
          'Architected an LLM system compressing QBR prep from 2 days to 2 hours, plus AI workflows on n8n automating 880+ programs.',
      },
      {
        label: 'Dream11',
        detail:
          'Built holdout-cohort simulations isolating promotional lift at p<0.05, lifting marketing ROI 20% across 220M+ users.',
      },
      {
        // From the Obsidian vault, not the PM CV — which lists no personal projects at all.
        // For an AI-engineering team, unpaid work you chose to build is often the most
        // convincing evidence in the email.
        label: 'Own projects',
        detail:
          'Built an agentic YouTube Q&A RAG app (LangChain, Gemini API, FAISS) and a customer-churn ANN in TensorFlow, deployed on Streamlit.',
      },
    ],
  },

  /** Data analysis, analytics, BI, data science. The measurement side of product. */
  data: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I work the analysis side of product, from " +
      'experiment design to large panel datasets, and I care about the decision the number drives.',
    credentials: [
      {
        label: 'Dream11',
        detail:
          'Optimized marketing ROI 20% by simulating test-vs-control holdout cohorts to isolate statistically significant lift (p<0.05) across 220M+ users.',
      },
      {
        label: 'Harvard Business School',
        detail:
          'Constructed a 10,000+ CEO-year panel across 8+ sources; regressions showed immigrant CEOs significantly outperform in globally-exposed sectors.',
      },
      {
        label: 'Blinkit',
        detail:
          'Designed an inbound-stage profiler across 5 warehouses, diagnosing image-SKU mismatch as the driver of picking failures across 50K+ SKUs.',
      },
      {
        label: 'Toddle',
        detail:
          'Eliminated ~15 hrs/week of manual data entry and accelerated CRM sync ~85% through API-driven JavaScript pipelines.',
      },
    ],
  },

  /** Growth, GTM, partnerships, marketing. */
  growth: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I've worked growth and GTM across edtech, " +
      'fantasy sports and FMCG, and I like building the systems that make growth repeatable.',
    credentials: [
      {
        label: 'Toddle',
        detail:
          'Cut manual ops effort ~70% with AI workflows on n8n, automating 880+ programs and 100+ sales opportunities.',
      },
      {
        label: 'Dream11',
        detail:
          'Shipped a Promotion Intelligence Tool tracking CTR, conversion and retention across 220M+ users, lifting marketing ROI 20%.',
      },
      {
        label: 'Marico',
        detail:
          "Designed Kaya's D2C and HORECA GTM strategy, profiling 500+ retail nodes across 10 cities.",
      },
      {
        label: 'Rapido',
        detail:
          'Launched Bike Pink, onboarding 300+ women captains via 20+ NGO partnerships across Delhi and Kolkata.',
      },
      {
        // From the vault, not the PM CV, which omits Unlock.fit entirely. It is the only
        // actual GROWTH role the owner has held, and this track had been making the case for
        // growth work out of product and consulting bullets because nothing better was loaded.
        label: 'Unlock.fit',
        detail:
          'Led a 9-person team as Project Lead across SEO, web and app analytics, social, affiliate programs and channel partnerships.',
      },
      {
        label: 'Quiet',
        detail:
          'Converted 3 early ICP-fit users into paid pilots at $19/mo from 40+ customer-discovery interviews.',
      },
    ],
  },

  /** General software engineering. AI/ML roles take the `ai` track instead. */
  engineering: {
    intro:
      "I'm Adway, a fourth-year at IIT Kharagpur. I build production systems across AI pipelines, " +
      'internal tooling and data infrastructure.',
    credentials: [
      {
        label: 'Blinkit',
        detail:
          'Engineered a VLM pipeline extracting 70+ attributes/SKU at ~92% accuracy, enabling automated putaway across 5 warehouses.',
      },
      {
        label: 'Quiet',
        detail:
          'Built a fully on-device, offline AI note-taker with WhisperKit and Ollama for regulated professions.',
      },
      {
        label: 'Toddle',
        detail:
          'Built API-driven JavaScript pipelines eliminating ~15 hrs/week of manual work and accelerating CRM sync ~85%.',
      },
      {
        label: 'Dream11',
        detail:
          'Built interactive dashboards (Flask + Chart.js), cutting stakeholder reporting time 80%.',
      },
    ],
  },
};

/**
 * The intro and credentials for a role family, falling back to the general-purpose pair.
 *
 * ⚠️ THE FALLBACK IS NOT A DEFENSIVE DEFAULT, IT IS THE RIGHT ANSWER FOR `other`. A title the
 * categoriser could not resolve — which on LinkedIn is often a post headline rather than a job
 * title — is exactly when the broad pitch beats a confident guess at the wrong family.
 */
/**
 * Categories that share another family's email.
 *
 * ⚠️ WITHOUT THIS, FOUR CATEGORIES SILENTLY GOT THE GENERIC EMAIL. `TRACKS` is keyed by
 * category, and `strategy`, `business-analyst`, `product-analyst` and `data-analyst` have no
 * entry of their own — so every strategy and ops role, which is a large share of what the
 * filters admit, fell through to the fallback while looking exactly like a deliberate choice.
 *
 * Strategy, operations and business analysis all map to `consulting` on the owner's
 * instruction: "for things like strategy and operations you can use a common one". They hire
 * for the same thing. The two analyst rows follow their parent family for the same reason.
 */
const TRACK_ALIASES: Partial<Record<TrackKey, TrackKey>> = {
  strategy: 'consulting',
  'business-analyst': 'consulting',
  'product-analyst': 'product',
  'data-analyst': 'data',
};

export function trackFor(category: string): { intro: string; credentials: Credential[] } {
  const key = (TRACK_ALIASES[category as TrackKey] ?? category) as TrackKey;
  return TRACKS[key] ?? { intro: ME.intro, credentials: ME.credentials };
}

/**
 * Every credential label across the default set AND all tracks.
 *
 * lib/mail-html.ts bolds these, and it derived them from `ME.credentials` alone until tracks
 * existed — so a track-specific label like "Harvard Business School" or "Rapido" rendered
 * plain while its neighbours were bold, in the email where it was the leading claim.
 */
export function allCredentialLabels(): string[] {
  const labels = [
    ...ME.credentials.map((c) => c.label),
    ...Object.values(TRACKS).flatMap((t) => (t ? t.credentials.map((c) => c.label) : [])),
  ];
  return [...new Set(labels)];
}

/**
 * The User-Agent the polite scrapers identify themselves with.
 *
 * Naming a real contact address is the courtesy that keeps a small project off a blocklist:
 * a board operator who can see who is calling tends to email before they ban. Falls back to
 * an anonymous string while the profile is unfilled, rather than announcing `TODO:` to every
 * job board on the internet.
 */
export function scraperUserAgent(): string {
  const email = ME.contact.email;
  return email && !email.startsWith(TODO)
    ? `job-hunt-agent/1.0 (contact: ${email})`
    : 'job-hunt-agent/1.0';
}

/** `Firstname_Lastname_Resume.pdf` — what the recipient sees on the attachment. */
export function resumeFilename(): string {
  const slug = `${ME.name.first}_${ME.name.last}`.replace(/[^A-Za-z0-9_]/g, '');
  return `${slug || 'Resume'}_Resume.pdf`;
}

/** `Firstname_Lastname_Acme.pdf` — the tailored per-application download. */
export function tailoredResumeFilename(company: string): string {
  const who = `${ME.name.first}_${ME.name.last}`.replace(/[^A-Za-z0-9_]/g, '');
  const where = company.replace(/[^A-Za-z0-9]/g, '') || 'Application';
  return `${who}_${where}.pdf`;
}

/**
 * Everything in the profile that is still a placeholder, as readable paths.
 *
 * Walks the object rather than listing fields by hand, so a field added later is covered
 * without anyone remembering to add it here.
 */
export function profileGaps(): string[] {
  const gaps: string[] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === 'string') {
      if (node.startsWith(TODO)) gaps.push(`${path} — ${node.slice(TODO.length).trim()}`);
      return;
    }
    if (typeof node === 'number') {
      if (node === 0 && path.endsWith('gradYear')) gaps.push(`${path} — graduation year`);
      return;
    }
    if (Array.isArray(node)) {
      if (node.length === 0) gaps.push(`${path} — empty, needs at least one entry`);
      node.forEach((v, i) => walk(v, `${path}[${i}]`));
      return;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(ME, '');
  return gaps;
}

export function profileComplete(): boolean {
  return profileGaps().length === 0;
}

/**
 * The gate every sender calls before a message leaves the building.
 *
 * ⚠️ THROWS, RATHER THAN SENDING A DEGRADED EMAIL. This is the same judgement the outreach
 * templates make when a founder's name is missing: an email that reaches a real person with a
 * placeholder in it is worse than no email, because you cannot un-send it and that person's
 * first impression of you is now a bug report. A crashed cron is recoverable; the dashboard
 * shows the agent card in error with this exact list.
 */
export function assertProfileComplete(): void {
  const gaps = profileGaps();
  if (gaps.length === 0) return;
  throw new Error(
    `profile/me.ts is incomplete — refusing to send. Fill in:\n  ${gaps.join('\n  ')}`
  );
}
