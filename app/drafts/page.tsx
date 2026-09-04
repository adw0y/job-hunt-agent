import { getAllJobIds, getJobContacts, getJobOutreaches, getJobs } from '@/lib/storage';
import { fmtDate } from '@/lib/format';
import { isGenericEmail } from '@/lib/contact';
import { jobSendCandidates } from '@/lib/job-autosend';
import { isHiringInbox } from '@/lib/job-contact';
import { isTeamDraft } from '@/lib/job-outreach-template';
import { greetedIn } from '@/lib/sequence';
import { companyLabel } from '@/lib/postjob';
import { categoryOf } from '@/lib/job-category';
import { resumeFor } from '@/lib/resume-file';
import { JobDraftBlock } from '../job-draft-block';
import { Nav } from '../nav';
import { SendJobButton } from '../send-job-button';
import type { Job, JobContact, JobOutreach } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Every draft the project has written, in one place.
 *
 * On /jobs a draft is a collapsed "Read the email before it goes" disclosure buried among
 * hundreds of discovered rows, and a row with no contact shows no draft at all — so a person
 * who just wants to review and send this morning's applications has to hunt for them. This
 * page flattens the queue: every job that has a written, unsent draft appears here, newest
 * first, each with the recipient, the full email and a Send button.
 */
export default async function DraftsPage() {
  const ids = await getAllJobIds();
  const [jobs, drafts, contacts, sendable] = await Promise.all([
      getJobs(ids),
      getJobOutreaches(ids),
      getJobContacts(ids),
      jobSendCandidates(),
    ]);
  const wouldSend = new Map(sendable.candidates.map((x) => [x.job.id, x.to]));

  // Only job rows that actually hold an unsent draft belong on this page.
  const drafted: Array<{ job: Job; draft: JobOutreach; contact?: JobContact }> = [];
  for (const id of ids) {
    const draft = drafts.get(id);
    if (!draft || draft.sentAt) continue;
    const job = jobs.get(id);
    if (!job) continue;
    drafted.push({ job, draft, contact: contacts.get(id) });
  }

  const sentCount = [...drafts.values()].filter((d) => d.sentAt).length;

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8 dark:bg-zinc-950 sm:px-8">
      <main className="mx-auto max-w-4xl">
        <Nav current="drafts" />

        <h1 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Drafts · {drafted.length}
        </h1>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
          Every application written and not yet sent, newest first. {sentCount} already sent ·
          sending is OFF until you raise JOB_SEND_MAX_PER_DAY, so these go out only when you
          press Send.
        </p>

        {drafted.length === 0 ? (
          <p className="rounded border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            No drafts yet. On the Discovered jobs page, press “Find contacts & draft” to write
            applications for the jobs that have a person to write to.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {drafted.map(({ job, draft, contact }) => {
              const teamDraft = isTeamDraft(draft.model);
              const greeted = teamDraft ? null : greetedIn(draft.text);
              const to = wouldSend.get(job.id);
              const person =
                contact?.emails.find((e) => e.person && !isGenericEmail(e.address)) ??
                contact?.emails.find((e) => isHiringInbox(e.address));
              const sendable = Boolean(to && person);
              return (
                <li key={job.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                      >
                        {job.title}
                      </a>
                      <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {companyLabel(job)} · {job.location || 'remote'} ·{' '}
                        <span className="italic">{job.source}</span> · {fmtDate(job.postedAt)}
                      </div>
                    </div>
                    {sendable && to && (
                      <SendJobButton
                        id={job.id}
                        to={to}
                        greeted={teamDraft ? 'team' : (person?.person ?? '')}
                        company={companyLabel(job)}
                      />
                    )}
                  </div>
                  {to && person && (
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      ✉ {person.person ?? 'Hi team'} · {to}{' '}
                      <span className="text-zinc-400 dark:text-zinc-500">({person.foundOn})</span>
                    </p>
                  )}
                  {!sendable && (
                    <p className="mt-1 text-xs text-amber-700 dark:text-amber-500">
                      Draft written, but no verified person to send to yet — press “Find contacts
                      &amp; draft” on the jobs page to look one up.
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                    Attaches: {resumeFor(categoryOf(job.title)).filename}
                  </p>
                  <JobDraftBlock id={job.id} draft={draft} greeted={greeted} />
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
