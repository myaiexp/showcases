# The package / example pattern

How a package and its examples are laid out, the contracts they're written against, and
the steps to add one. Showcases, each package's primary content, follow the same contracts
plus their own: [showcases.md](showcases.md). The dated design records in `docs/plans/` hold the
rationale and the alternatives considered; read them for why, not for how things work now.

## Layout

```
packages/<pkg>/
  package.ts              definePackage({...})
  docs/
    SOURCE.json           where the official docs come from (hand-written)
    MANIFEST.json         what vendoring fetched (generated, always tracked)
    pages/ repo/          the vendored docs (gitignored when the licence forbids republishing)
  examples/<slug>/
    meta.ts               defineMeta({...}): metadata only, imports nothing heavy
                          (a showcase has showcase.ts, defineShowcase, in its place)
    main.ts               export default mount: the running code
    style.css, *.ts       optional scoped styles and helpers
  shared/*.ts             optional setup and sample data every example of the package imports
  shared/traps.md         the gallery's trap log (§ Trap lists)
  comparisons/<entry>.ts  defineComparison({...}), written in the comparison phase
```

`meta.ts` and `showcase.ts` stay light because every `meta.ts` of a package ships in one chunk
and every `showcase.ts` in another, which the home page loads (`scripts/vite/package-modules.ts`):
whatever they import ships with that chunk.

The app finds packages by glob (`src/registry.ts`) and each package's examples through lazy modules
of its own: `package.ts?metas`, `?showcases`, `?mounts` and `?sources`, made by the same plugin, which
also counts the examples for the home page. Nothing that loads with the app may list examples: there
are 19,000. Package and example slugs are the
directory names: kebab-case, and permanent once published.

## Contracts (`src/types.ts`)

- **`definePackage`**: `name`, `npm`, `tagline`, optional `about`, `category` (one of
  `CATEGORIES`), `homepage`, `docsUrl`, `repo`, `added`, and `sections`, the official docs'
  chapter order. The package page groups examples by section in this order; past 24
  examples it adds a search (title, summary, slug, section, tags) and a section picker. Within
  a section examples run by title, after any slugs in the optional `lead` list (in its order),
  so a gallery can open on its strongest example. Optional
  `credit` (text, url, license, licenseUrl) is the attribution a CC BY or CC BY-SA docs
  licence asks for; the package page and every example's "Built from" list show it.
- **`defineMeta`**:
  - `title`, `summary`, `section` (one of the package's sections), `tags` (the API names
    shown, which the package page's search matches), `added`.
  - `docs`: the vendored files used, as keys of `docs/MANIFEST.json`.
  - `provenance`: `'pure'` for examples built from the docs, `'legacy'` for pages migrated
    from the original showcases, which predate the docs-only rule (GSAP and Motion still
    have some).
  - `audio: true` for examples that make sound and have no silent preview; such a card
    never mounts. A sound example that can render its card silently (Tone.js renders
    offline and draws the waveform) leaves it unset.
- **`mount(el, { preview, signal })`**: builds into `el` and returns a cleanup. It may be
  async. `signal` aborts on unmount: pass it to `fetch` and to loaders, and stop work
  when it fires. The host runs a late cleanup itself if the mount resolves after
  unmount. A throw or reject shows an error inside that card only.

The example view shows every file in the example folder as its source, so the code a
reader sees is the code that runs. Keep `main.ts` readable: setup first, then the
library calls the example is about. Move DOM scaffolding and sample data into helper
files when it would bury them. Every file stays ≤300 lines with a one-line header.
`shared/` is for what would otherwise be copied into every example (library setup, a
basemap, a sample dataset) and is not shown as source, so the feature an example is
about never lives there.

A package's shared stage is built on library-agnostic modules in `src/`. A new package gets
a starter `shared/stage.ts` on them, and an empty `shared/traps.md`, from `pnpm new-package`.

- `src/stage/lifecycle.ts`: `createLifecycle({ label, parent: ctx.signal, onError })` owns
  the parts that have nothing to do with the library.
  - `every`/`after` never fire after dispose, and a throw goes to `onError`.
  - `wait` rejects the one page-wide `STOPPED` on dispose.
  - `frame(fn(t, dt))` is a rAF loop that stops on a throw.
  - `play(script)` swallows `STOPPED`.
  - `onDispose` callbacks run last-registered first, and immediately if registered late.
  - `dispose()` is idempotent.

  The package re-exports `STOPPED` and adds its own parts (ghosts, loop wrappers, engine setup).
- `src/stage/ownership.ts`: `createOwnership(life, free, after)` is the stage's `own`, with
  `forget`, `release` and `has`. On dispose it frees newest first, then runs `after` (remove the
  DOM). Create it before any other `onDispose`, so it runs last. A thing owned after dispose is
  freed on the next microtask, once the mount's synchronous setup has run.
- `src/stage/chrome.ts`: `createScene` makes the sized scene box; `createChrome(el, scene, …)` puts
  it in a column with the caption (`say`), readout panel (`info`), hint and control bar, and in a
  card overlays the caption. Set what is particular to the package on the returned elements.
- `src/stage/pane.ts` and `src/stage/pane-row.ts`: tagged cells sharing one scene, and a row of
  captioned panes.
- `src/stage/fill.ts`: a showcase root that fills the mount element and follows its resizes.
- `src/stage/framed-example.ts`: `framedExample(import.meta.url, mountHere, frame)` runs an example in
  an iframe with its own copy of the library, for one that keeps state once per window (themes,
  registries). It forwards the iframe's errors, links the page's stylesheets into it and sizes it to
  its content. A gallery whose iframe has its own page and lifecycle (melonJS, Zephyr3D, A-Frame,
  raylib) uses the parts in `src/stage/frame.ts`: `frameLoaded`, `importInFrame`, `race`.
- `src/ui/controls.ts`: `button`/`slider`/`toggle`/`select`/`color`/`text`, with options
  objects. One DOM shape, `label.ctl > span.ctl-name + input (+ output)`, is styled by
  `controls.css` at zero specificity. A package's `controls.ts` adapts it to the argument
  order its examples use.
- `src/ui/bound-controls.ts`: `boundControls(bar, signal)` is those builders with the stage's bar
  and signal filled in, each returning null in a card. The integrity test fails a package that
  pastes its own copy of these wrappers or of the chrome's control bar.
- `src/random.ts`: `seeded(seed)` returns a repeatable stand-in for `Math.random`, for sample
  data and drawings that must look the same on every mount. Examples import it straight from
  `@/random.ts`, under that name. `seededLcg`, `seededParkMiller`, `seededMinstd` and `seededXorshift` are older
  generators kept for the pictures already drawn from them; new examples use `seeded`. The integrity
  test fails a package that pastes its own copy of `seeded` (mulberry32), aliases one of these, or names a
  function of its own `seeded` or `rng`. A page the example loads in an iframe cannot import it
  and keeps its own.
- `src/once.ts`: `once(load)` and `onceByKey()` run a load on first use and share its promise with
  the whole page, for wasm engines, fonts and data files. A failed load is forgotten, so the next
  mount tries again. A library that keeps its own failed init (Perspective, Vizzu) or never reports it
  (DuckDB) needs its files downloaded before it is started: `src/assets/download.ts` returns a file's
  bytes (`download`) or lends a blob: URL of it (`withLocalCopy`). The integrity test fails a module
  that keeps a promise itself (`test/kept-promises.ts`). Give such a variable its type: the test takes
  an untyped `lib.preload()` for a promise only when the same file awaits it.
- `src/boot-worker.ts`: `bootWorker(url, boot)` starts a page-wide worker. It rejects when the
  worker's script fails, and terminates a worker that did not start.

Some older stages still style their own column with a `shared/stage.css`; they use the lifecycle,
and ownership where their teardown fits it.

Files made in code (examples never download) go through `src/assets/`, which knows no library:
`wav.ts` (`wavBytes`, `wavBlob`), `data-url.ts` (`dataUrl`, `toBase64`) and `gltf/`, with `Glb`
(a model builder), `geo.ts` (low-poly shapes and skin weights) and `packGlb` for a package that
builds its own glTF JSON. A package keeps only what its library needs around them, such as a
blob: URL it revokes. The integrity test fails a package that writes a GLB or WAV header itself.

Bundled fonts come from `src/assets/fonts.ts`: `loadFaces({ Lora: [LORA.regular, LORA.bold] })` adds
the faces to the page under that family name and resolves when text in them can be measured. It has
`INTER` (one variable face), `LORA`, `KALAM` and `CAVEAT`, Latin characters only. Each face loads once
per page, and one that failed is tried again on the next call. Name only the faces the gallery uses:
each is a download.

A stage uses the same two names for cleanup in every gallery: `own(thing)` destroys or
disposes that object on cleanup and returns it, and `onDispose(fn)` runs a callback on
cleanup. Never call a callback registration `own`: builders copy stage idioms between
galleries.

## Trap lists

Most galleries keep a list of what surprised their builders: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. Read it before building
and add to it, one entry per trap with the version it applies to. Two forms exist:

- **`shared/traps.md`**, which `pnpm new-package` creates. Newer galleries use it.
- **Comments in a shared `.ts` file**, in the older galleries: usually `shared/stage.ts`, and
  `shared/chart.ts` (ECharts, VChart), `shared/plot.ts` (Observable Plot), `shared/graph.ts`
  (G6), `shared/ui.ts` (Motion) or `shared/lifecycle.ts` (Sortable.js). Add to the list where
  it already is.

Eleven older galleries have no list, only their package-rules.md entry: animejs, babylon-js,
gsap, maplibre-gl, mermaid, perspective, playcanvas, pretext, sigma, spark and three-js. When
you find the first trap in one, create its `shared/traps.md` and take it off this list.

[package-rules.md](package-rules.md) holds each gallery's must-not-break rules and the tests
that enforce them; the trap list holds the detail behind them.

## Preview cards

Gallery cards are 200px tall (320px for a showcase, [showcases.md](showcases.md) § Sizes) and
have `pointer-events: none`; a click opens the full view.
`src/preview/host.ts` mounts them one at a time, nearest to the viewport centre first,
once a card has been in view for 150 ms, and unmounts a card 800 ms after it leaves view.
At most 6 run at once. When the page drops under ~20 fps the cap falls (to 1 at worst)
and climbs back once frames recover, and a card whose own mount turned a healthy page
slow is skipped for the rest of the visit (its stage gets `data-preview="benched"`). A
heavy card therefore stays blank on slow devices. So in `ctx.preview`:

- look alive with no input: autoplay or loop, or cycle sample inputs on a timer;
- skip control panels; fit about 260×200 (a showcase: 320px tall, from phone width up to about 700px);
- no network requests, no sound;
- keep it light (fewer particles, a lower resolution).

`el` is a flex column that centres its children: in a card, inside a box of the card's
fixed height that clips; in the full view, a block at least 360px tall. Content that should span
the full width needs `width: 100%`.

## Styles

Examples are mounted into the page, not an iframe, so their CSS is global.
`style.css` is one block nested under the example's own attribute:

```css
/* Stagger grid: tiles and colours */
[data-example='animejs/stagger-grid'] {
  .tile { background: var(--accent); }
}
```

Use base.css tokens (`--bg`, `--bg-surface`, `--fg-1..3`, `--accent`, `--green` …,
`--space-1..6`) for chrome. The example's own visuals are free.

No `@keyframes`: CSS nesting doesn't allow them inside the scope block, and the build
fails on them. Animate with the library itself or `element.animate()`.

## Adding a package

1. `pnpm new-package <slug> <npm> <Category>`. This reads homepage, repo and description
   from the npm registry.
2. `pnpm add <npm>`.
3. Fill `docs/SOURCE.json` ([vendoring.md](vendoring.md)), then `pnpm vendor-docs <slug>`.
4. Set `sections` in `package.ts` to the docs' chapter order.
5. Record traps in `shared/traps.md` as you find them (§ Trap lists). When the gallery has a
   shared stage, page-wide state or an offline test, give it an entry in
   [package-rules.md](package-rules.md).

## A package not on npm

raylib is C, compiled from its own source to WebAssembly, so it bends the steps above.
The pattern takes only these changes:

- **`package.ts`** is written by hand (`new-package` reads the npm registry). It gives
  `install` (the line the package page shows, e.g. `git clone --branch 6.2 …`) in place
  of `npm`. The integrity test wants exactly one of the two.
- **The library is pinned in the package**, not in `pnpm-lock.yaml`:
  `packages/raylib/build.json` holds the source tag and commit, the compiler version and
  every flag. Its tag matches the docs' `SOURCE.json` ref, so the docs and the compiled
  library are one version.
- **Builds are committed.** Each example's `main.c` compiles to `build/program.js` and
  `build/program.wasm` through `pnpm raylib-build` (`scripts/raylib/`). It runs where
  `emcc` is: aino has it, so sessions there pass no `--host`. A session on the VPS fallback
  passes `--host desktop`, which syncs the sources over ssh, builds there and copies
  `build/` back. CI and deploy never compile C. `build/stamp.json` holds a
  hash of everything the build read and of the two artefacts, and
  `test/raylib-builds.test.ts` fails when the C changed after the last build.
- **The source the reader sees is the C.** The app's source view lists an example's
  `.c`, `.h` and `.glsl` files (main.c first), and `main.ts` is the three-line loader
  that hands the built files to the package's stage.
- **The build machine fetches only the library's source** (raylib's `src/`), never its
  `examples/`, so the purity rule holds there too.

## Adding an example

1. Read the vendored docs for one feature, and only those (§ Purity).
2. `pnpm new-example <pkg> <slug> "<Title>" "<Section>"`.
3. Write `main.ts`. In `meta.ts` fill `summary`, `tags` and `docs`, the files you read.
4. `pnpm check:pkg <pkg>` (§ Checking). The integrity test (`test/integrity.test.ts`)
   checks the package (slug, category, sections, no "Showcase(s)" section, exactly one of
   `npm`/`install`, docs only from official hosts, vendored files matching their sha256 in
   MANIFEST or, with `redistribute: false`, untracked and gitignored, `lead` slugs that exist,
   no network use, no hand-written GLB or WAV header, no comma expression with two or more
   assignments: write a block body, one statement per line, and `return` a last call whose
   promise the caller awaits; no ternary whose two branches are the same, and no ternary chain that compares one value with
   three or more strings: use a `Record` keyed by the type, or a `switch` where the cases narrow a union), each example (section,
   `added` date, each docs ref in MANIFEST,
   docs refs on every pure example and showcase, unique titles) and each CSS file (one block
   under the example's `[data-example]`, no `@keyframes`, at most 300 lines, opening with a
   `/* header */` comment), plus comparisons' `sourceUrl` and `ours` slugs.
   The network check (`test/network-use.ts`) reads every `.ts`, `.tsx`, `.css` and `.html` file in
   `examples/` and `shared/` (HyperFrames' compositions have a test of their own), and the pages in
   `src/`. It fails request calls (`fetch`, `new WebSocket`, …), any remote
   `src`, `<link href>` or `url()`, and any string naming a real host; name placeholder hosts `*.example`,
   `*.test` or `example.com`. A use that sends nothing from a card (a link target, a `blob:`
   fetch) gets an entry with its reason in `test/network-allowlist.ts`. It cannot see a request
   the library makes by itself, such as a default tile or font URL: that needs the package's own
   offline test.
5. Look at the card and the full view in `pnpm dev`. To check many cards at once, open
   `/dev/cards.html?pkg=<pkg>` (`&slugs=a,b` or `&offset=16&limit=16`, `&settle=<ms>`).
   It mounts each card with `preview: true` into a 280×200 box (560×320 for a showcase), one
   at a time and without the gallery's frame-rate governor, so a slow headless browser
   (SwiftShader) shows every card instead of blanking some. Each label reads OK / EMPTY / THROW and the mount time;
   `window.__cards` has `results` (filled as cards land, each with the `errors` it logged and,
   apart, its console `warnings`), `finished`, `pageErrors`, `pageWarnings`, `done`, and
   `unmount()`, which runs every cleanup and reports CLEANUP-THROW. Warnings show on the label
   without failing a card; for a library that reports misuse only with console.warn (AG Charts),
   `&warn=fail` turns a card that warned WARN. WebGL cards slow each other down under SwiftShader, so poll
   `__cards.finished` rather than awaiting `done` in one eval.
   **WebGL needs caxi with SwiftShader.** caxi's default Chrome and `laxi screenshot`
   (chrome-headless-shell, launched with `--disable-gpu`) create no WebGL context, so a WebGL
   example fails with "Cannot create WebGL context". Set
   `CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'` before
   the `caxi open` that starts the browser (`caxi stop` first if one runs); its Chrome then renders
   WebGL through SwiftShader. Checked 2026-12-20 on a Phaser showcase with caxi's browser on shelly.
   caxi's Chrome is killed at 1.2 GB. Chrome itself is ~330 MB and the page ~90 MB, but a
   heavy card can cost far more: the first Mosaic (DuckDB) card adds ~330 MB, so 16 live
   cards crash. `&keep=<N>` keeps only the newest N mounted, running older cards'
   cleanups first (their boxes read "released", and the summary counts CLEANUP-THROW).
   `&limit=24&keep=2` checked 24 Mosaic cards at a 780 MB peak. Memory a package holds
   page-wide (datasets loaded once, WASM heaps) still grows with each card, so page
   through with `offset` rather than one huge `limit`.

   A change that touches many galleries gets a before/after check:
   `pnpm cards:snapshot before.json <pkg>... --base <dev url>` on master's code, the same
   into `after.json` on yours, then `pnpm cards:compare before.json after.json`, which
   lists status regressions and new error lines and exits 1 on any (new warning lines are listed
   but do not fail it). The snapshot does not use caxi: it starts a headless Chrome per package,
   with software WebGL and a 4 GB cap, and drives it over DevTools (`scripts/dev/cdp.ts`). It
   stops if that browser has no WebGL, keeps the finished cards of a page that hangs or crashes,
   and writes `done: true` only once every package finished. Defaults: `--limit 16
   --keep 4`; cesium and zephyr3d need `--keep 1`. `CARDS_CHROME` names another Chrome and
   `CARDS_CHROME_ARGS` replaces the WebGL flags.

A rich package aims at hundreds of examples. Aim for one example per documented feature
or option, plus combinations the docs describe. Each example should show one idea
clearly, not a kitchen sink.

## Checking

`pnpm check` over the whole repo costs memory in proportion to the number of galleries.
Measured on 2026-11-15 with 35 galleries, tsc peaked around 4 GB and `vite build` around
6 GB; there are far more galleries now, so expect more. Two builders running it at once
pushed the VPS into an out-of-memory kill. Sessions now run on aino (32 threads, 30 GB RAM),
with the VPS copy as the fallback while aino is down. The work is split:

- **`pnpm check:pkg [<pkg>...]`** (`scripts/check.ts`) is the builder's check. Each
  package gets its own tsconfig, written to `node_modules/.cache/showcases-check/`. That
  tsconfig extends the root one and includes only `packages/<pkg>`, `src/**/*.d.ts` and the
  tests that cover the package: `test/<pkg>-*.test.ts`, plus any `test/*.test.ts` whose own
  source names `packages/<pkg>/`, such as `gallery-controls.test.ts` (vitest never
  type-checks, so tsc is what catches their strict-index errors), so the compiler options are
  the same and only the file set is smaller (about 0.5 GB at most). It never builds. The
  integrity test then runs for those packages only (`SHOWCASES_PACKAGES`), with those same
  test files. With no args, the scope comes from the branch's diff against master plus
  untracked files. A `packages/<pkg>/` path adds that package. A path under
  any other root tsconfig `include` entry adds the app-shell type-check and every test.
  `tsconfig.json`, or anything under a directory the tsconfig `paths` point into (`src`,
  through `@/*`), brings in the whole-repo tsc, because every package imports it. An
  empty diff is an error, not a pass. Dependency changes (`package.json`, the lockfile)
  only print a note; the whole-repo check sees their importers.
- **`pnpm check`** runs the whole-repo tsc, every test and the build. The test and build
  steps queue on `flock` over `showcases-check.lock` in the git common dir, which every worktree
  shares. The tsc and build steps go through helm's `build-lock` where it exists; tsc takes
  the flock only where `build-lock` is missing. On aino both run on aino itself, the build in
  one of `offload`'s local slots (`--no-local` is met by a slot there). On the VPS fallback
  the build goes to another machine or not at all. With no slot or machine free it fails, so
  try again.
- **A bare `vite build`** is refused on a machine with under 24 GB of memory
  (`scripts/vite/build-guard.ts`): it peaks near 19 GB. That refuses it on the VPS but not on
  aino. To see whether the site builds, run
  `flock "$(git rev-parse --git-common-dir)/showcases-check.lock" build-lock --check --no-local vite build`.
  The `flock` is the one `pnpm check` holds: aino has slots for four jobs but not memory for
  two builds. On aino the output lands in `dist/` (gitignored); from the VPS it stays on the
  other machine.
- **`pnpm test:coverage`** runs the `src/` and `scripts/` tests with v8 coverage and fails under
  the floor in `vite.config.ts` (`test.coverage.thresholds`). Its table lists untested files too.
  `packages/` is left out: a percentage says nothing about visual examples. CI runs it. Raise
  the floor when new tests raise the numbers. On the VPS fallback run `offload pnpm test:coverage`:
  there it took 113 s, long enough for a command limit to cut it off (43 s on aino under load).
- **CI** (`check:types`, `test`, `test:coverage`, `build`) and deploy's type-check gate always check the
  whole repo. A scoped check never replaces them, so anything it misses still fails there.

What only the whole-repo check sees: one package's global declarations reaching another
package. That is a hidden dependency, so fix it in the package that relies on it, the way
`packages/playcanvas/shared/xr.ts` stopped leaning on another package's `@types/webxr`.

## Dev server

`pnpm dev` is `scripts/dev/serve.ts`, not bare Vite (`pnpm exec vite` is still there).
Measured with 92 galleries: serving every module of every gallery peaks near 3 GB, but
bundling the dependencies (623 of them, one Rolldown run) peaks at 6 to 7 GB even without
their source maps (`scripts/dev/prebundle.ts`), and much of that is not handed back. So the dev server never bundles:

- **Before it starts**, `scripts/dev/prebundle.ts` brings `node_modules/.vite/deps` up to
  date in a process that then exits, waiting for `showcases-check.lock` like the heavy
  checks. A worktree bundles once, then again only when its key changes: the installed
  lockfile (`node_modules/.pnpm/lock.yaml`), the Vite config, its plugins and the run-time finds
  below (`scripts/dev/deps-key.ts`).
  Worktrees cannot share a bundle: Vite's hash includes the absolute root, and the bundle
  imports Monaco's CSS by absolute path. `pnpm dev --force` bundles afresh.
- **While it runs**, a changed key stops it, re-bundles outside, and starts it again.
  `scripts/dev/bundle-guard.ts` makes the server exit where Vite would bundle inside it:
  at startup when Vite's own hashes do not match the bundle, on its own restart for a config
  change, and on an import the bundle lacks (a new
  example's subpath, a worker's import the scan cannot follow), whose id it records in
  `node_modules/.vite/showcases-extra-deps.json` for `optimizeDeps.include`. Open pages
  reconnect and reload about a minute later. `--mode` and `--config` are refused: they
  would give the server a different hash than its bundle.
- **Both run in their own systemd scopes**, capped at 6G (server) and 10G (bundle), with
  `oom_score_adj` 500: whatever outgrows its cap dies alone, and when the box runs out the
  kernel kills them before a deploy or a session.
- **One server per worktree.** `node_modules/.showcases/dev-server.json` names the
  process serving the worktree and its URL (`scripts/dev/server-record.ts`). Where one runs,
  `pnpm dev` prints its URL on stdout and exits 0, waiting first if it is still starting, so
  a subagent reuses the session's server. `pnpm dev --replace` stops it and starts afresh (a
  bigger heap, a wedged server). Raw `pnpm exec vite` prints the running one's URL and exits 1.
  A claim names its holder by pid and start time, so a crashed server never blocks a restart.
  Each server holds about 20,000 inotify watches (measured 2026-12-23) and aino allows 524,288
  per user, room for about 26 servers, so memory is the limit on how many run at once.
- **`?still` keeps a page from reloading** (`scripts/dev/still-page.ts`): with several builders on
  one server, an edit by one reloads every open page and blanks another's screenshot. Open
  `http://localhost:5173/?still#/d3/daylight` for a capture or a long check; the page hears of no
  edit, and opening the URL again shows the current files. `pnpm cards:snapshot` does this itself.
- **Vendored docs are not watched** (`scripts/dev/package-watcher.ts`), so restart the server
  with `--replace` after `pnpm vendor-docs`.

The startup scan only works because `optimizeDeps.entries` leaves vendored docs out: their
HTML imports code that does not resolve, and one failure makes Vite skip the whole scan. It finds the
libraries examples import through `src/dev/scan-examples.ts`, because the scan runs no plugin's `load`
and so cannot follow the app's own way to an example. After changing either, `pnpm dev --force`
should still report about as many dependencies bundled (623 on 2026-12-25).

`patches/vite@8.3.8.patch` stops the server's heap from growing on each example edit or
add (idea #8789). Vite 8.3's bundled es-module-lexer read each import specifier with
`eval`, and V8's compilation cache kept every eval'd source. Each source was a slice of
the whole module, so each kept a full copy of the module alive. `src/registry.ts` then
expanded to about 80k imports, read again after every edit, so with four browsers reloading
the heap passed 2 GB within minutes. `scripts/dev/import-lexer.test.ts` fails if any eval
comes back. Vite 8.4 bundles es-module-lexer 3, which has no eval, so that part goes when
upgrading.

The same patch keeps an edit from freezing the server. Re-reading a module after an edit, Vite
8.3 scanned its whole import list once per import, minutes of work for `src/registry.ts` as it was; the
patch looks each up in a map (0.3 s). `scripts/dev/soft-invalidation.test.ts` counts the steps:
if it passes without the patch on a newer Vite, that part can go too.

## Purity

The rule is in CLAUDE.md. Why it is shaped this way:

- **The point** is to see what each package's own docs make possible, unprompted by how
  others have used it. The comparison phase measures that gap later, so leaking
  community examples into the build would make the comparison meaningless.
- **Allowed inputs**: `packages/<pkg>/docs/` and the package's own published code in
  `node_modules/<npm>/`: source, type definitions and README all count as documentation,
  because they describe the library, not how anyone used it. Official docs pages with
  inline snippets count as docs. A standalone gallery of demos counts as examples, even
  an official one (a repo's `examples/`, threejs.org/examples), so it isn't vendored, and
  an `examples/` or demo folder shipped inside the npm package is off limits the same way.
  For a package not on npm, its own source at the pinned tag stands in for `node_modules`
  (raylib: the `src/` that `pnpm raylib-build` checks out on the build machine).
- **`docs` refs are a declaration, not proof.** The test checks only that they resolve.
  Whoever reviews a batch of new examples samples a few and confirms that each one's API
  usage appears in its cited docs.
