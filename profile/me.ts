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
    full: todo('your full name, as it should appear on the resume'),
    /** Used for "Hi, I'm X" and the email sign-off. */
    first: todo('the name you go by'),
    last: todo('your surname'),
  },

  contact: {
    /**
     * The address on your resume and in your email signature. May differ from GMAIL_USER,
     * which is the account that actually sends — set that in .env.local, not here.
     */
    email: todo('your contact email'),
    phone: todo('your phone, with country code, e.g. +91 9XXXXXXXXX'),
    city: todo('your city'),
    country: todo('your country'),
    timezone: todo('e.g. IST (GMT+5:30)'),
  },

  links: {
    linkedin: todo('https://www.linkedin.com/in/...'),
    /** Leave as '' if you don't have one. Empty is fine; a TODO is not. */
    portfolio: '',
    github: '',
  },

  education: {
    institution: todo('your college or university, in full'),
    /**
     * The short form you'd actually type to a stranger. This is what goes under your name in
     * the sign-off and into the subject line, so it should read the way a person says it out
     * loud ("IIT Kgp", "BITS Pilani", "NIT Trichy"), not the registrar's version.
     */
    shortName: todo('short form, e.g. IIT Kgp'),
    degree: todo('e.g. B.Tech Computer Science'),
    gradYear: 0,
    /** CGPA or percentage, as you'd write it. '' if you'd rather not state it. */
    score: '',
  },

  /**
   * ⚠️ LOAD-BEARING, AND THE MOST COMMONLY MISSING LINE IN A STUDENT'S COLD EMAIL.
   *
   * A startup reading an unsolicited application from a student has exactly one disqualifying
   * question: "can this person actually start?" Leaving it unanswered means the reader supplies
   * their own answer, and the pessimistic one is free. Every template states this explicitly.
   */
  availability: {
    /** Human phrasing, dropped straight into the email. e.g. 'January 2027'. */
    from: todo('when you can start, e.g. January 2027'),
    /** Optional qualifier: 'full-time', 'a 6-month internship', 'part-time until May'. */
    shape: todo('full-time / internship / duration'),
  },

  /**
   * The one-sentence self-introduction. Opens every cold email after the hook.
   *
   * Write it as you would say it. It should survive being read by someone who is skimming:
   * who you are, where you are, what you have actually done.
   */
  intro: todo('one sentence: who you are, where you study/work, what you do'),

  /**
   * ⚠️ VERBATIM INTO EVERY COLD EMAIL. Your strongest 4-6 items, your own figures.
   *
   * Rules that earn a reply, learned from the upstream project's send history:
   *  - A number beats an adjective. "cut turnaround 85%" beats "significantly improved".
   *  - Name the thing you built, not the team you were on.
   *  - One line each. A founder reads these on a phone, in a lift.
   *  - Do not pad to six. Four real ones outperform six with two weak entries.
   */
  credentials: [
    { label: todo('Company or project'), detail: todo('what you built and the number it moved') },
  ] as Credential[],

  /**
   * How every email signs off. Rendered one line each, after 'Best,'.
   * Typically [first name, institution] — the college line is doing real work for a student.
   */
  signOff: [] as string[],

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
    /** For a post you found on LinkedIn. */
    linkedin: todo('e.g. saw your linkedIn post, <name> from <college> :)'),
    /** For everything else. */
    generic: todo('e.g. saw your post, <name> from <college> :)'),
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
  ownAddresses: [] as string[],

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
