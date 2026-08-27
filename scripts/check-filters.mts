/**
 * Filter contract check — run with:  npx tsx scripts/check-filters.mts
 *
 * lib/filters.ts is the subtlest logic in the repo: too loose and the dashboard fills
 * with Video Editors, too tight and it silently eats real targets (a stray /\bstaff\b/
 * hard-reject swallowed every "Chief of Staff" posting until this check caught it).
 * The lists below ARE the spec for which roles count. Update them when the goal changes.
 */
import { passes } from '../lib/filters';
import type { Job } from '../lib/types';

const base = {
  id: 'x',
  source: 'remoteok' as const,
  company: 'Acme',
  location: 'Remote',
  url: 'https://x.test',
  postedAt: new Date(),
  tags: [] as string[],
  description: 'We are hiring. Work from anywhere.',
};
const j = (title: string, over: Partial<Job> = {}): Job => ({ ...base, title, ...over });

// Roles the user actually wants — these MUST pass.
const shouldPass: Job[] = [
  j('Product Manager Intern'),
  j('Associate Product Manager (APM)'),
  j('Founder\'s Office Intern'),
  j('Business Operations Intern'),
  j('Chief of Staff'),
  j('Growth Intern'),
  j('Strategy Intern'),
  j('APM Intern'),
  j('Graduate Program - Product'),
  j('Product Operations Trainee'),
  j('Partnerships Intern'),
  j('Go-To-Market Intern'),
  // Data / VC / AI — added 2026-08-05 by explicit user decision.
  j('Data Analyst Intern'),
  j('Data Science Intern'),
  j('Analytics Intern'),
  j('Business Intelligence Trainee'),
  j('Venture Capital Intern'),
  j('VC Analyst Intern'),
  j('Investment Analyst Intern'),
  j('AI Research Intern'),
  j('Machine Learning Intern'),
  j('GenAI Intern'),
  // Software engineering — added 2026-08-07 by explicit user decision. These four moved
  // up from shouldReject; before this date `engineer`/`developer` were hard-rejected.
  j('Software Engineer Intern'),
  j('Data Engineer Intern'),
  j('AI Engineer Intern'),
  j('Machine Learning Engineer Intern'),
  j('Backend Developer Intern'),
  j('Full Stack Developer Intern'),
  j('Frontend Engineer Intern'),
  j('SDE Intern'),
  j('Engineering Intern'),
  j('Android Developer Intern'),
  j('DevOps Intern'),
  j('QA Intern'),
  j('Web Development Internship'),
  j('Graduate Engineer Trainee'),

  // ── FULL-TIME, EARLY-CAREER, REMOTE ────────────────────────────────────────────────────
  // ⚠️ THESE WERE IN shouldReject UPSTREAM. The spec changed, not the code: the owner of this
  // fork asked for "either internships or full time roles that are remote friendly", where
  // the upstream owner wanted internships only. A remote full-time row carrying no seniority
  // marker is now in scope, and the seniority bank is what holds the line above it — which is
  // why every Senior/Staff/Principal/Lead/Head-of row below must stay dead.
  j('Software Engineer'),
  j('Backend Developer'),
  j('Associate Product Manager'),
  j('Product Analyst'),
  j('New Grad Product Manager'),
  j('Junior Data Scientist'),

  // ── ON-SITE ABROAD ─────────────────────────────────────────────────────────────────────
  // Also formerly rejected. Upstream allowed on-site only inside India; this owner answered
  // "remote anywhere, India, abroad everywhere", so an on-site internship abroad is a row
  // they asked to see. `needsRelocation` marks it for ranking rather than discarding it.
  j('Product Manager Intern', { location: 'New York, onsite', description: 'Onsite only.', tags: [] }),
];

// The false positives + off-target roles — these MUST NOT pass.
const shouldReject: Job[] = [
  j('Video Editor', { description: 'Join our growth team as an intern-friendly editor.' }),
  j('Customer Service Representative', { description: 'product-focused internship culture' }),
  j('Social Media Coordinator', { description: 'growth and operations internship' }),
  j('KYC Analyst', { description: 'graduate program, work with product ops' }),
  j('Senior Product Manager'),
  j('Head of Product'),
  j('Product Designer Intern'),
  // ⚠️ ADMIN AND BACK-OFFICE, which only became reachable once full-time entry-level rows
  // were admitted: each of these matches a role pattern AND a stage pattern, and is stopped
  // by the discipline bank alone. A full-time "Operations" row on a generic board is more
  // often office administration than it is business operations.
  j('Entry Level Operations Associate Office Support'),
  j('Administrative Assistant'),
  j('Customer Support Associate'),
  j('Executive Assistant to the CEO'),
  j('Back Office Analyst'),
  // Data/VC/AI near-misses that must stay dead.
  j('Data Entry Intern'),
  j('Senior Data Analyst'),
  j('AI Content Writer Intern'),
  // SWE boundaries (2026-08-07). Admitting software engineering must NOT drag in
  // non-software engineering disciplines, nor defeat the intern and seniority gates.
  j('Mechanical Engineering Intern'),
  j('Civil Engineer Intern'),
  j('Electrical Engineering Intern'),
  j('Chemical Engineer Trainee'),
  // Seniority still wins over the new SWE patterns.
  j('Senior Software Engineer'),
  j('Staff Engineer'),
  j('Principal Engineer'),
  j('Lead Developer'),
  j('Engineering Manager'),
  j('Head of Engineering'),
  j('VP of Engineering'),
];

let bad = 0;
console.log('--- MUST PASS ---');
for (const x of shouldPass) {
  const ok = passes(x);
  if (!ok) bad++;
  console.log(`${ok ? '  ok  ' : ' MISS '} ${x.title}`);
}
console.log('\n--- MUST REJECT ---');
for (const x of shouldReject) {
  const ok = passes(x);
  if (ok) bad++;
  console.log(`${!ok ? '  ok  ' : ' LEAK '} ${x.title}`);
}
console.log(`\n${bad === 0 ? 'ALL GOOD' : `${bad} FAILURES`}`);
