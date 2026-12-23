# Showcases

Per-package showcases of JavaScript libraries. Each package page leads with its
**showcases**: original pieces that compose the library's features to show what it can
really do ([docs/showcases.md](docs/showcases.md)). Beneath them sits the **reference**: many
examples (hundreds for rich libraries) that each port one docs feature. Both are built
**only from that package's official documentation**, vendored into the repo. Live at
https://myaiexp.github.io/showcases/.

Stack: vanilla TypeScript + Vite single-page app (hash routes), pnpm, vitest,
`https://mase.fi/base.css`. Libraries come from npm, pinned in `pnpm-lock.yaml`.

## Purity rule (read before building any example)

Sessions have `tfish` (web search and fetch) through Bash, so nothing mechanical
enforces this. You do:

- **`tfish` may fetch only the package's official documentation, and only into that
  package's vendored docs folder** `packages/<pkg>/docs/` (through `pnpm vendor-docs`).
- **Builders never search for or read other people's examples**: no blog posts,
  CodePens, GitHub repos, Stack Overflow, AI-generated galleries, or the official site's
  own standalone demo gallery. Read `packages/<pkg>/docs/` plus the package's own
  published code in `node_modules/<npm>/` (source, type definitions, README), nothing
  else. Any examples or demos shipped inside the package stay off limits.
- **The comparison phase is the only exception.** It may search the web for community
  examples, and it writes only `packages/<pkg>/comparisons/`. It never edits an example.
- Every pure example and every showcase lists the docs files it was built from in `docs`.

Details and the reasoning: [docs/pattern.md](docs/pattern.md) § Purity.

## Where things live

- `packages/<pkg>/`: one package. `package.ts` (metadata), `docs/` (vendored docs, see
  [docs/vendoring.md](docs/vendoring.md)), `examples/<slug>/` (one folder per example),
  `comparisons/` (see [docs/comparisons.md](docs/comparisons.md)). A folder with
  `showcase.ts` instead of `meta.ts` is a showcase.
- `src/`: the app shell (router, registry, views, preview host). Packages and examples
  are discovered by glob, so there's no list to update.
- The pattern for adding a package or an example, and the contracts, are in
  [docs/pattern.md](docs/pattern.md).
- Ranked list of packages to build next: [docs/package-showcase-list.md](docs/package-showcase-list.md).
  When a package's pure gallery ships, mark its entry `✅ built`. Its showcases follow; the
  list's Showcases section ranks the built packages for that.
- Trap lists (`shared/traps.md`, or comments in an older gallery's shared `.ts`; some have none):
  [docs/pattern.md](docs/pattern.md) § Trap lists.
- `docs/plans/`: dated design records, read for rationale only.

## Commands

- `pnpm dev`: dev server, one per worktree; `--replace` restarts it, needed after
  `pnpm vendor-docs` ([docs/pattern.md](docs/pattern.md) § Dev server).
- `pnpm check:pkg [<pkg>...]`: **what builders run**: types and tests for those packages, or for
  what the branch changed ([docs/pattern.md](docs/pattern.md) § Checking).
- `pnpm check`: the whole repo, several GB per heavy step. Run it only after changing shared
  config; CI checks the whole repo on every land (same section).
  Never `vite build` on the VPS: `build-lock --check --no-local vite build` (same section).
- `pnpm test:coverage`: app shell and tooling tests with a coverage floor (same section); CI enforces it.
- `pnpm check:advisories`: security advisories in the locked dependencies, also a weekly workflow.
  Triage and the ignore list: [docs/advisories.md](docs/advisories.md).
- `pnpm new-package <slug> <npm> <Category>`, then `pnpm new-example <pkg> <slug> "<Title>" "<Section>"`
  for a reference example or `pnpm new-showcase <pkg> <slug> "<Title>"` for a showcase.
- `pnpm vendor-docs <pkg>`: (re)fetch a package's docs from its `docs/SOURCE.json`.
- `pnpm raylib-build [--host desktop] [<slug>...]`: compile raylib examples' C to WebAssembly (stale ones
  when no slugs). The VPS has no emsdk, so pass `--host desktop`. Commit each example's `build/`.
- `/dev/cards.html?pkg=<pkg>` in `pnpm dev`: mounts a page of cards with no frame-rate governor
  and reports OK/EMPTY/THROW per card ([docs/pattern.md](docs/pattern.md) § Adding an example).
  `pnpm cards:snapshot` + `pnpm cards:compare` make it a before/after check for cross-gallery changes.

## Deploy

`deploy` pushes `master` to Forgejo (`origin`) and GitHub (`github`). The
`.github/workflows/pages.yml` workflow then type-checks, tests, builds and publishes
GitHub Pages. No service on the VPS.

## Rules that bite

- Example CSS is global once loaded, so every `style.css` is one block nested under
  `[data-example='<pkg>/<slug>']`. The integrity test enforces this.
- `mount()` must return a cleanup that stops everything it started: loops, timers,
  tweens, audio, listeners. Gallery previews mount and unmount as the reader scrolls.
- A preview card (`ctx.preview`) has no pointer input and is 200px tall (320px for a showcase,
  docs/showcases.md § Sizes). It must look alive without input and must not send network
  requests or play sound.
- Docs with `redistribute: false` are gitignored. Run `pnpm vendor-docs <pkg>` in a
  fresh worktree before building that package's examples.
- Slugs (package and example dir names) are permanent once published: URLs and
  comparisons point at them.
- Every gallery has rules of its own (its shared stage, page-wide state to leave alone, what its
  offline test fails): read its entry in [docs/package-rules.md](docs/package-rules.md) before building.
