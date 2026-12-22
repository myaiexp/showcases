// Fetches a package's docs sources into a staging dir and swaps them in, all or nothing
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import type { DocsManifest, DocsSourceFile, ResolvedSource } from '../../src/types.ts';
import type { FetchedPage, fetchHtml, fetchPages, vendorGit } from './fetchers.ts';
import { crawl, extractLinks, pageFile } from './paths.ts';

/** The network calls vendoring makes, passed in so a test can fail one of them. */
export interface Fetchers {
  vendorGit: typeof vendorGit;
  fetchPages: (urls: readonly string[]) => ReturnType<typeof fetchPages>;
  fetchHtml: typeof fetchHtml;
}

/**
 * Vendors what `<pkgDir>/docs/SOURCE.json` lists into `<pkgDir>/docs`. Everything is fetched
 * into a staging dir and swapped in only when every source succeeded, so a failed run
 * throws and leaves the previous vendored docs and MANIFEST intact.
 */
export async function vendorPackage(pkgDir: string, fetchers: Fetchers): Promise<DocsSourceFile> {
  const target = join(pkgDir, 'docs');
  const sourcePath = join(target, 'SOURCE.json');
  if (!existsSync(sourcePath)) throw new Error(`${sourcePath} not found`);
  const source = JSON.parse(readFileSync(sourcePath, 'utf8')) as DocsSourceFile;

  const docs = mkdtempSync(join(pkgDir, '.vendor-'));
  try {
    await vendorInto(docs, source, fetchers);
    for (const name of readdirSync(target)) {
      if (name !== 'SOURCE.json') rmSync(join(target, name), { recursive: true, force: true });
    }
    for (const name of readdirSync(docs)) renameSync(join(docs, name), join(target, name));
  } finally {
    rmSync(docs, { recursive: true, force: true });
  }
  return source;
}

async function vendorInto(docs: string, source: DocsSourceFile, fetchers: Fetchers): Promise<void> {
  const urlOf = new Map<string, string>();
  const pageAt = new Map<string, FetchedPage>();
  const resolved: ResolvedSource[] = [];
  for (const s of source.sources) {
    if (s.kind === 'git') {
      console.log(`git ${s.repo}@${s.ref}`);
      // Each repo is cloned into its own staging dir and then moved into repo/, so with
      // several git sources every file keeps the blob URL of the repo it came from, and
      // two repos shipping the same path fail loudly instead of overwriting each other.
      const staging = join(docs, '.git-source');
      const commit = fetchers.vendorGit(s.repo, s.ref, s.paths, staging);
      for (const file of walk(staging)) {
        const rel = relative(staging, file);
        const to = join(docs, 'repo', rel);
        if (existsSync(to)) throw new Error(`${s.repo} and an earlier git source both ship ${rel}`);
        mkdirSync(dirname(to), { recursive: true });
        renameSync(file, to);
        urlOf.set(relative(docs, to), `${s.repo.replace(/\.git$/, '')}/blob/${commit}/${rel}`);
      }
      rmSync(staging, { recursive: true, force: true });
      resolved.push({ ...s, commit });
      continue;
    }
    const urls =
      s.kind === 'pages'
        ? [...s.urls]
        : await crawl(s.start, s.prefix, s.max, async (u) => {
            const page = await fetchers.fetchHtml(u);
            return page && { url: page.url, links: extractLinks(page.html, page.url) };
          });
    if (s.kind === 'crawl' && urls.length === 0) throw new Error(`crawl found no pages: ${s.start} did not load`);
    console.log(`${s.kind}: ${urls.length} pages`);
    for (const page of await fetchers.fetchPages(urls)) {
      const file = pageFile(page.url);
      const earlier = pageAt.get(file);
      if (earlier) {
        // Two spellings of one page (`/a` and `/a/`, common in a crawl) lose nothing.
        if (earlier.url === page.url || earlier.markdown === page.markdown) continue;
        throw new Error(`${page.url} and ${earlier.url} are different pages but both map to ${file}`);
      }
      pageAt.set(file, page);
      const path = join(docs, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, `<!-- source: ${page.url} -->\n\n${page.markdown}\n`);
      urlOf.set(file, page.url);
    }
    resolved.push(s);
  }

  const files: Record<string, { url: string; sha256: string }> = {};
  for (const [file, url] of [...urlOf].sort(([a], [b]) => a.localeCompare(b))) {
    const sha256 = createHash('sha256').update(readFileSync(join(docs, file))).digest('hex');
    files[file] = { url, sha256 };
  }
  const manifest: DocsManifest = { fetched: new Date().toISOString(), sources: resolved, files };
  writeFileSync(join(docs, 'MANIFEST.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  const ignore = join(docs, '.gitignore');
  if (source.redistribute) rmSync(ignore, { force: true });
  else writeFileSync(ignore, '# Docs licence does not allow republishing: re-run pnpm vendor-docs\n*\n!SOURCE.json\n!MANIFEST.json\n!.gitignore\n');

  console.log(`${Object.keys(files).length} files vendored`);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
