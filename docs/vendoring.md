# Vendoring a package's docs

`pnpm vendor-docs <pkg>` fills `packages/<pkg>/docs/` from `docs/SOURCE.json` and
writes `docs/MANIFEST.json`. Builders read these files instead of the web (CLAUDE.md §
Purity rule).

## SOURCE.json

```json
{
  "license": "MIT (docs repo LICENSE)",
  "redistribute": true,
  "sources": [
    { "kind": "git", "repo": "https://github.com/o/r", "ref": "v1.2.0", "paths": ["README.md", "docs"] },
    { "kind": "pages", "urls": ["https://lib.dev/docs/a", "https://lib.dev/docs/b"] },
    { "kind": "crawl", "start": "https://lib.dev/docs/", "prefix": "https://lib.dev/docs/", "max": 400 }
  ]
}
```

- **`git`**: docs that live in a repo as markdown or MDX. This does a shallow sparse
  clone at `ref` (a tag matching the installed version, ideally; a full 40-character
  commit SHA for a repo that tags no releases) and copies `paths` into
  `docs/repo/`. A path may be a glob (`docs/pages/*.md`, `**` for any depth) to take one
  format when the repo ships each page twice. A path starting with `!` excludes what it
  matches from every other path (`"!src/**/*.test.ts"`, `"!docs/drafts"`), with git's glob
  rules (`scripts/vendor/pathspec.ts`): `*` stays in one directory and a wildcard-free
  path also drops everything under it. MANIFEST pins the resolved commit and
  links each file to its blob URL. Several `git` sources share `docs/repo/`, each file
  keeping its own repo's URL; two repos shipping the same path fail the run. A symlink
  is copied as the file it points to; one that leads out of the clone, or to a path that
  `paths` doesn't check out, is skipped with a warning.
- **`pages`**: a fixed list of docs pages, fetched with `tfish fetch` as markdown into
  `docs/pages/<host>/<path>.md`. The first line of each file is its source URL. In the host
  and path a `.html`, `.php` or `.aspx` ending is dropped and every run of characters other
  than letters, digits, `_`, `-` and `/` becomes one `-`; a query string is added after a `-`.
  So `https://animejs.com/documentation` is `pages/animejs-com/documentation.md`, and a URL
  ending in `.md` gives a file ending in `-md.md`. Copy the paths an example cites from
  `MANIFEST.json` rather than working them out.
  A URL ending in `.md`, `.markdown` or `.txt` (a site's raw-markdown copy, or `llms.txt`) is
  stored as served: tfish reads it as HTML and drops whatever an HTML snippet in a
  code fence swallows. Prefer those copies when a site offers them. One that fails to load, or
  is served as HTML, goes through tfish after all and the run still succeeds, so look for
  `falling back to tfish` in its output. A page that still
  fails after one retry fails the run, so take a URL that no longer exists out of the list.
- **`crawl`**: starts at `start` and follows links under `prefix`, breadth-first, up to
  `max` pages. Links come from each page's raw HTML, because tfish's extracted markdown
  drops navigation. Content is fetched and stored as for `pages`. A dead link (404, 403) is skipped; a
  temporary failure (429, 5xx), or a page tfish can't read, fails the run.
- **Failures**: a direct request gets 30s and is tried three times on a dropped connection, a
  timeout or a 5xx. A `git` or `tfish` command that hangs is killed after a limit
  (`scripts/vendor/fetchers.ts`) and fails the run by name.
- Prefer `git` when the docs are in a repo. It is versioned and exact.

**Official only.** Every URL must be on the host of the package's `homepage`, `docsUrl`
or `repo`, and the integrity test fails otherwise. Don't vendor community tutorials,
or official demo galleries either (those are examples, see pattern.md § Purity).

## Licence and `redistribute`

The repo is public, so vendored files are republished. Check the licence of the
**docs** (the docs repo's LICENSE, or the site's terms), not just the library's:

- An explicit permissive licence (MIT, Apache-2.0, BSD, ISC, CC-BY) means
  `redistribute: true`, and the files are committed. A CC BY licence also needs
  `credit` in `package.ts` (pattern.md § Contracts), which the gallery displays.
- CC BY-SA means `redistribute: true` as well, with `credit` like CC BY. Its share-alike term
  covers adapted versions, and vendored files are committed unmodified under their own licence.
- No licence found, all rights reserved, or software copyleft (AGPL/GPL/LGPL docs) means
  `redistribute: false`. The script writes `docs/.gitignore` so that only `SOURCE.json`,
  `MANIFEST.json` and the `.gitignore` are tracked. Builders re-run `pnpm vendor-docs`
  in their worktree to get the files back.

Record what you found in `license`, e.g. `"none found (site only)"`. The integrity test
checks docs refs against `MANIFEST.json`, so CI never needs the files or the network. With
`redistribute: false` it also fails if git tracks anything in `docs/` but those three files,
or if `.gitignore` holds other rules than the script wrote.

## Re-vendoring

The script fetches every source into a staging folder (`packages/<pkg>/.vendor-*`). Once all
of them have succeeded it replaces everything in `docs/` except `SOURCE.json`, so a failed
run keeps the previous docs and MANIFEST. Two different pages whose URLs map to one file
(`/Foo` and `/Foo.html`) fail the run too. MANIFEST stores a sha256 per file, so `git diff
MANIFEST.json` shows which pages changed upstream. Never edit a vendored page by hand: the
integrity test compares each committed page with its sha256 and fails on a difference, and on a
committed page MANIFEST does not list. After a bump, check that examples
citing changed pages still match the docs.

An unchanged sha for a tfish-fetched page doesn't prove the page is unchanged: on
2026-12-09 tfish still returned docs.univer.ai pages stamped docs version 1.5.0 and
1.6.2 when the site served 1.6.3. Pages fetched as served (`.md` URLs, `git`) don't
have that problem.
