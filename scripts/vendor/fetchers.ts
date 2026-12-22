// Vendoring network calls: git sparse checkout, tfish fetch, raw HTML for links
import { cpSync, lstatSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, normalize, relative, sep } from 'node:path';
import { withoutExcluded } from './pathspec.ts';
import { request } from './request.ts';
import { run } from './run.ts';

/** Generous: a large repo's checkout takes minutes. It only has to end a stalled connection. */
const GIT_TIMEOUT_MS = 15 * 60_000;
/** For one batch of 10 pages. */
const TFISH_TIMEOUT_MS = 5 * 60_000;

export interface FetchedPage {
  url: string;
  markdown: string;
}

/**
 * Sparse, shallow clone of `repo` at `ref`; copies `paths` into `dest`. Returns the commit
 * the ref resolved to, so MANIFEST pins exactly what was read. A path starting with `!` is
 * an exclude glob applied to every other path, e.g. to leave a repo's test files out.
 */
export function vendorGit(repo: string, ref: string, paths: readonly string[], dest: string): string {
  const tmp = mkdtempSync(join(tmpdir(), 'vendor-docs-'));
  try {
    const git = (...args: string[]): string =>
      run('git', args, { cwd: tmp, env: cleanGitEnv(), stdio: ['ignore', 'pipe', 'inherit'], timeoutMs: GIT_TIMEOUT_MS });
    const includes = paths.filter((p) => !p.startsWith('!'));
    const excludes = paths.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
    for (const p of [...includes, ...excludes]) {
      if (isAbsolute(p) || normalize(p).startsWith('..')) throw new Error(`path escapes the repo: ${p}`);
    }
    const sparse = ['sparse-checkout', 'set', '--no-cone', ...includes.map((p) => `/${p}`)];
    if (/^[0-9a-f]{40}$/.test(ref)) {
      // A full commit SHA, for repos that tag no releases: clone --branch takes only
      // branches and tags, so fetch the one commit and check it out sparsely.
      git('init', '--quiet', '.');
      git('remote', 'add', 'origin', repo);
      git('fetch', '--quiet', '--depth=1', '--filter=blob:none', 'origin', ref);
      git(...sparse);
      git('checkout', '--quiet', 'FETCH_HEAD');
    } else {
      git('clone', '--quiet', '--depth=1', '--filter=blob:none', '--sparse', '--branch', ref, '--', repo, '.');
      git(...sparse);
    }
    const commit = git('rev-parse', 'HEAD').trim();
    const root = realpathSync(tmp);
    const copyable = (from: string): boolean => {
      if (staysInClone(root, from)) return true;
      console.warn(`  ! skipped ${relative(root, from)}: it links outside the vendored paths`);
      return false;
    };
    for (const p of includes) {
      // A glob path (e.g. "docs/pages/*.md") copies only the tracked files it matches,
      // so a repo that ships each page in two formats can vendor just one of them.
      // Directories are listed through ls-files too whenever there are excludes to apply.
      // Excludes are filtered here rather than passed to ls-files: see ./pathspec.ts.
      const listed = /[*?[]/.test(p) || excludes.length > 0;
      const pathspec = /[*?[]/.test(p) ? `:(glob)${p}` : p;
      const files = listed
        ? withoutExcluded(git('ls-files', '-z', '--', pathspec).split('\0').filter(Boolean), excludes)
        : [p];
      if (files.length === 0) throw new Error(`${repo}@${ref} has nothing matching ${p}`);
      for (const f of files) {
        const from = join(root, f);
        if (!lstatSync(from, { throwIfNoEntry: false })) throw new Error(`${repo}@${ref} has no ${f}`);
        if (!copyable(from)) continue;
        const to = join(dest, f);
        mkdirSync(join(to, '..'), { recursive: true });
        // dereference: vendored docs are plain files, never links into the clone. Node
        // (24) ignores it for nested links unless there is a filter.
        cpSync(from, to, { recursive: true, dereference: true, filter: copyable });
      }
    }
    return commit;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/**
 * Whether `path`, with every link in it resolved, is a file of the clone at `root` (itself
 * a real path). The repo is someone else's, so a link in it may name any file on this
 * machine, and copying that would publish it. A link to a path that was not checked out
 * (outside the sparse paths) counts as outside too, as does anything in `.git`.
 */
function staysInClone(root: string, path: string): boolean {
  let real: string;
  try {
    real = realpathSync(path);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw err;
  }
  const [top] = relative(root, real).split(sep);
  return top !== '..' && top !== '.git';
}

interface TfishEnvelope {
  results: { url: string; final_url?: string; text: string }[];
  errors?: { url: string; error: string }[];
}

/** A URL whose path names a plain-text file: a site's raw markdown copy of a page, or llms.txt. */
export const isTextUrl = (url: string): boolean => /\.(md|markdown|txt)$/i.test(new URL(url).pathname);

/**
 * Fetches pages as markdown. Text URLs (`.md`, `.txt`) are stored as served: tfish treats
 * them as HTML and loses whatever an HTML snippet in a code fence swallows (a page's whole
 * first half, on fullcalendar.io). A text URL answered with HTML falls back to tfish. The
 * rest go through tfish, 10 per call (its per-call limit). Pages tfish could not read are
 * asked for once more, then the call throws naming every one still missing: a page left out
 * here would be deleted from the vendored docs.
 */
export async function fetchPages(
  urls: readonly string[],
  callTfish: (batch: readonly string[]) => string = tfishFetch,
): Promise<FetchedPage[]> {
  for (const url of urls) if (!/^https?:\/\//.test(url)) throw new Error(`not an http(s) URL: ${url}`);
  const pages: FetchedPage[] = [];
  const viaTfish: string[] = [];
  for (const url of urls) {
    const page = isTextUrl(url) ? await fetchText(url) : null;
    if (page) pages.push(page);
    else viaTfish.push(url);
  }
  if (pages.length) console.log(`  fetched ${pages.length} text pages as served`);
  const first = readThroughTfish(viaTfish, callTfish);
  pages.push(...first.pages);
  if (first.failed.size > 0) {
    console.log(`  retrying ${first.failed.size} failed pages`);
    const retry = readThroughTfish([...first.failed.keys()], callTfish);
    pages.push(...retry.pages);
    if (retry.failed.size > 0) {
      const list = [...retry.failed].map(([url, error]) => `  ${url}: ${error}`).join('\n');
      throw new Error(`${retry.failed.size} of ${urls.length} pages could not be fetched:\n${list}`);
    }
  }
  return pages;
}

/** Reads `urls` in batches: the pages that came back, and why each of the others did not. */
function readThroughTfish(
  urls: readonly string[],
  callTfish: (batch: readonly string[]) => string,
): { pages: FetchedPage[]; failed: Map<string, string> } {
  const pages: FetchedPage[] = [];
  const failed = new Map<string, string>();
  for (let i = 0; i < urls.length; i += 10) {
    const batch = urls.slice(i, i + 10);
    const env = JSON.parse(callTfish(batch)) as TfishEnvelope;
    const errors = new Map((env.errors ?? []).map((e) => [e.url, e.error]));
    const returned = new Set(env.results.map((r) => r.url));
    for (const r of env.results) pages.push({ url: r.url, markdown: r.text });
    // Checked against what was asked for, so a page tfish says nothing about counts as failed.
    for (const url of batch) if (!returned.has(url)) failed.set(url, errors.get(url) ?? 'not in the tfish response');
    console.log(`  fetched ${Math.min(i + 10, urls.length)}/${urls.length} through tfish`);
  }
  return { pages, failed };
}

/** One text page as served, or null when it fails to load or turns out to be HTML (then tfish reads it). */
async function fetchText(url: string): Promise<FetchedPage | null> {
  let problem: string;
  try {
    const page = await request(url);
    if (page.ok && !/html/i.test(page.type)) return { url, markdown: page.body.trimEnd() };
    problem = `${url}: ${page.ok ? `served as ${page.type}` : `HTTP ${page.status}`}`;
  } catch (err) {
    problem = (err as Error).message;
  }
  console.warn(`  ! ${problem}, falling back to tfish`);
  return null;
}

const RATE_LIMITED = /\b429\b|RATE_LIMIT/;

export type TfishFailure = { kind: 'minute' } | { kind: 'daily'; resets: string | null } | { kind: 'other' };

/**
 * What a failed tfish call's stderr says. The per-minute limit and the daily free quota
 * both answer 429 [RATE_LIMIT_EXCEEDED]; only the first is worth waiting out.
 */
export function tfishFailure(stderr: string): TfishFailure {
  if (!RATE_LIMITED.test(stderr)) return { kind: 'other' };
  if (!/\bdaily\b/i.test(stderr)) return { kind: 'minute' };
  const resets = /\bresets? at ([^.\n]+)/i.exec(stderr)?.[1]?.trim() ?? null;
  return { kind: 'daily', resets };
}

/**
 * One tfish fetch call. tfish allows 150 URLs a minute per account, shared by every
 * session vendoring at once, so a per-minute 429 waits and retries instead of failing a
 * long run. The daily quota fails at once: no backoff outlasts it.
 */
function tfishFetch(batch: readonly string[]): string {
  for (let attempt = 1; ; attempt++) {
    try {
      return run('tfish', ['fetch', ...batch, '--json', '--full'], {
        timeoutMs: TFISH_TIMEOUT_MS,
        maxBuffer: 256 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      const stderr = String((err as { stderr?: unknown }).stderr ?? '');
      const failure = tfishFailure(stderr);
      if (failure.kind === 'daily') {
        const when = failure.resets ? `it resets at ${failure.resets}` : 'wait for it to reset';
        throw new Error(`tfish's daily fetch quota is used up; ${when}, then re-run pnpm vendor-docs.`);
      }
      if (attempt >= 8 || failure.kind === 'other') {
        process.stderr.write(stderr);
        throw err;
      }
      const wait = 15 * attempt;
      console.warn(`  rate limited, retrying in ${wait}s (attempt ${attempt})`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, wait * 1000);
    }
  }
}

/** Request timeout, too early, too many requests: the same URL may load on the next run. */
const TEMPORARY_4XX = new Set([408, 425, 429]);

/**
 * Raw HTML of one official docs page and the URL it resolved to after redirects, used
 * only to discover links for a crawl: tfish returns extracted content with navigation
 * stripped, so it cannot see the links. Null when the site says there is no such public
 * page (a dead link). A failure that outlasts request()'s retries throws: skipping it would
 * drop the page and every page only it links to.
 */
export async function fetchHtml(url: string): Promise<{ url: string; html: string } | null> {
  const page = await request(url);
  if (!page.ok) {
    if (page.status >= 500 || TEMPORARY_4XX.has(page.status)) throw new Error(`${url}: HTTP ${page.status}`);
    console.warn(`  ! ${url}: HTTP ${page.status}`);
    return null;
  }
  return { url: page.url, html: page.body };
}

/** Env without inherited GIT_* repo pointers, so the clone can never touch this repo. */
function cleanGitEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key];
  return env;
}
