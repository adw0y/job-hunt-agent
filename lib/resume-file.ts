import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The resume PDF(s) attached to outreach emails.
 *
 * ⚠️ THE FILENAME IS WHAT THE RECIPIENT SEES in their mail client, so it is built from your
 * name (`Firstname_Lastname_Resume.pdf`) rather than whatever the file was called when it
 * came out of Canva. The upstream project shipped one attached as `Name_Ch_Resume.pdf.pdf`.
 *
 * Read from disk at send time rather than bundled as base64: the file is ~150KB and would
 * bloat every serverless function that transitively imports the mailer. `process.cwd()` is
 * the project root in a Vercel function, and the read is cached after the first send.
 *
 * ⚠️ TWO RESUMES, ONE PER ROLE FAMILY (owner's instruction 2026-09-04): "use the pm cv for pm
 * data ai founders office etc roles, only use the other one for consulting." A consulting
 * team and a PM team do not want to read the same attachment, and the consulting CV leads
 * with the client-facing work. The default (PM) CV is used for every family except the
 * consulting family (consulting, strategy, business analysis), which gets the consulting CV.
 */

export type ResumeSpec = {
  /** Path segments relative to the project root. */
  path: string[];
  /** What the recipient sees in their mail client. */
  filename: string;
};

/** The default CV: product, data, AI, founder's office, engineering, growth, VC. */
const PM_RESUME: ResumeSpec = {
  path: ['profile', 'resume-pm.pdf'],
  filename: 'Adway_Jha_Resume.pdf',
};

/** The consulting CV, used only for the consulting family. */
const CONSULTING_RESUME: ResumeSpec = {
  path: ['profile', 'resume-consulting.pdf'],
  filename: 'Adway_Jha_Consulting_Resume.pdf',
};

/**
 * The raw categories that resolve to the consulting family's email (see TRACK_ALIASES in
 * profile/me.ts). `strategy` and `business-analyst` share consulting's email, so they share
 * its resume too; `product-analyst` and `data-analyst` resolve to product/data and keep the
 * PM CV.
 */
const CONSULTING_CATEGORIES = new Set(['consulting', 'strategy', 'business-analyst']);

export function resumeFor(category?: string): ResumeSpec {
  return category && CONSULTING_CATEGORIES.has(category) ? CONSULTING_RESUME : PM_RESUME;
}

export const RESUME_FILENAME = PM_RESUME.filename;

const cache = new Map<string, Buffer | null>();

/**
 * Returns null rather than throwing when the file is missing. A missing attachment must not
 * take down the send: an outreach email that arrives without the resume is a great deal
 * better than one that never arrives, and the caller surfaces the omission.
 */
export async function readResumePdf(): Promise<Buffer | null> {
  return readResumeFor(undefined);
}

/** Reads the resume for a role family, falling back to the PM CV for unknown families. */
export async function readResumeFor(category?: string): Promise<Buffer | null> {
  const spec = resumeFor(category);
  const key = spec.path.join('/');
  if (cache.has(key)) return cache.get(key) ?? null;
  try {
    const buf = await readFile(path.join(process.cwd(), ...spec.path));
    // Guard against a truncated or wrong-typed file being mailed to a founder.
    if (buf.length < 1000 || buf.subarray(0, 5).toString() !== '%PDF-') {
      cache.set(key, null);
      return null;
    }
    cache.set(key, buf);
    return buf;
  } catch {
    cache.set(key, null);
    return null;
  }
}

/** The recipient-visible filename for a role family. */
export function resumeFilenameFor(category?: string): string {
  return resumeFor(category).filename;
}

/**
 * How the resume reaches the recipient: attached, linked, or both.
 *
 * ⚠️ `attach` IS THE DEFAULT AND THAT IS A DELIBERATE RECOMMENDATION, not inertia. Asked
 * whether a Google Drive link would help with spam placement (2026-08-18), the honest answer is
 * that it is as likely to hurt:
 *
 *  - A file-sharing link from an unknown sender is a textbook phishing shape. Microsoft 365
 *    and Outlook, which plenty of Indian startups run on, score `drive.google.com` links from
 *    strangers harder than they score a small PDF.
 *  - The failure mode is SILENT AND WORSE. If Drive sharing is not "anyone with the link", the
 *    recruiter hits a request-access wall and it reads exactly like being ignored. An
 *    attachment either arrives or bounces, and a bounce is something this project detects.
 *  - Recruiters forward the mail into an ATS or file the attachment. No file often means no
 *    resume in their system.
 *  - And a ~150KB PDF is a modest signal next to the real one: sending volume. The 5-to-20
 *    daily jump matters far more than how the resume travels.
 *
 * `both` is the hedge worth trying: the file for the ATS, the link for a phone reader and as a
 * fallback if a filter strips the attachment. `link` alone drops the attachment entirely.
 *
 *   RESUME_DELIVERY  attach (default) | link | both
 *   RESUME_LINK_URL  the share URL. Without it, `link` and `both` fall back to attaching,
 *                    because sending no resume at all is the one outcome worse than either.
 */
export type ResumeDelivery = 'attach' | 'link' | 'both';

export function resumeLinkUrl(): string {
  return process.env.RESUME_LINK_URL?.trim() ?? '';
}

export function resumeDelivery(): ResumeDelivery {
  const raw = process.env.RESUME_DELIVERY?.trim().toLowerCase();
  if ((raw === 'link' || raw === 'both') && resumeLinkUrl()) return raw;
  return 'attach';
}
