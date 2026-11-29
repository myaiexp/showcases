# HyperFrames traps (@hyperframes/player 0.9.104)

Read before building an example. Add to it when you hit a new one.

## Shape of an example

- **The composition is the example.** Each example folder holds `composition.html`, the whole
  composition as the docs write it (doctype, `<head>` scripts, styles, `#root`, the timeline
  script), and a short `main.ts` that imports it with `?raw` and calls
  `await stage.play(composition)`. The source view shows `composition.html` first. Extra
  compositions an example loads by path (`data-composition-src`) are more `.html` files in the
  same folder, handed to `play()` through `files`. `main.ts` holds only what happens around the
  player: controls, event logs, the player API.
- **Line 1 of every `.html` file is an HTML comment** saying what it is (the file-header rule).
  A comment before `<!doctype html>` does not change the parsing mode.
- **Load libraries from jsDelivr, exactly as the docs do**, with the installed version:
  `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>`.
  `shared/libs.ts` swaps each URL for the bundled copy; an unknown file throws and names the
  row to add. Installed: gsap 3.15.1 (+ CustomEase, MotionPathPlugin), animejs 4.5.0
  (`dist/bundles/anime.umd.min.js`, global `anime`), d3 7.9.2 (`dist/d3.min.js`), three 0.187.0
  (`build/three.module.js`, imported from a `<script type="module">`), and
  `@hyperframes/shader-transitions@0.9.104/dist/index.global.js` (global `HyperShader`).
  `test/hyperframes-offline.test.ts` fails any other remote URL and any wrong version.
- **Images, audio and nested files go through `files`.** A composition writes
  `src="assets/logo.png"` or `data-composition-src="compositions/intro.html"`; `main.ts` passes
  `files: { 'assets/logo.png': dataUrl, 'compositions/intro.html': introHtml }`. HTML values
  become localized blob: URLs, `data:`/`blob:` values are used as they are, and every quoted
  `"path"` / `"./path"` in the compositions is replaced. Paint pictures in code (a canvas
  `toDataURL()`), never a URL.

## The composition contract (docs: reference/html-schema, guides/gsap-animation)

- Root: `data-composition-id`, `data-start="0"`, `data-width`, `data-height` and, almost always,
  `data-duration`. The `#root` box needs a real size in CSS (`width:1920px;height:1080px`).
- One timeline, `gsap.timeline({ paused: true })`, registered as
  `window.__timelines[<composition id>]` after its tweens are added. The key must equal the
  root's `data-composition-id`, or the player waits out its load limit and fires `error`.
- Timed elements need an `id`, `data-start`, `data-duration` and `class="clip"`; the runtime
  hides them outside their window. Never show/hide clips or play/seek media from a script.
- Prefer `fromTo()` with explicit positions: the player seeks backwards and at random (loops,
  the scrubber), and a `from()` can read a mid-animation value as its end.
- `from()` after a `to()` on the same property reads its end value when the timeline is built,
  so it is wrong even in forward playback (a ball flew back to 0); use `fromTo()`.
- A relative `data-start="intro + 0.5"` names a clip **`id`**: the referenced clip needs that
  `id`, or the dependent clip never shows. An `<img>` without `data-duration` lasts 3 s.
- An inferred root duration ends at the last tween; `tl.set({}, {}, 5)` extends it (docs:
  packages/core/docs/common-mistakes.md). An explicit `data-duration` is clearer.
- The full view's controls cover the bottom ~120 px of the frame: keep what matters above
  y ≈ 960.
- No `Date.now()`, `Math.random()`, timers or `requestAnimationFrame` in compositions; seed
  any randomness (a small mulberry32 written in the composition is fine). No `repeat: -1`
  without a finite root `data-duration`.
- Text sizes are in composition pixels (1920 wide). A card shows the frame ~280 px wide, so
  anything under ~60 px is unreadable there.

## Player and cards

- `createStage(el, ctx)` sets card attributes itself: `autoplay loop muted audio-locked`,
  `disable-click-to-play`, `disable-fullscreen`, `assets-loading-ui="none"`,
  `shader-loading="none"`, `shader-capture-scale="0.25"`. Full views get `controls`,
  `autoplay loop muted`, and `shader-capture-scale="0.5"`. Override with `play(html, { attrs })`,
  `paused: true` (no autoplay, in cards too: the card then calls `play()` itself) or
  `once: true` (no loop, full view). `parent` puts a player somewhere other than the screen
  (a grid cell, a `<hyperframes-slideshow>`); each parent holds one player. Never create a `<hyperframes-player>` yourself (the test fails
  it): the stage removes players on dispose, which ends the iframe and everything in it.
- **Shader transitions are memory-hungry.** Each transition pre-captures every frame of both
  scenes as textures at `shader-capture-scale`. At scale 1 two 1080p transitions pushed the
  page past 1.2 GB in caxi's Chrome. Keep full views at 0.5 (the stage default) and keep
  transitions at most ~1 s.
- HyperShader: every scene listed in `scenes` starts `style="opacity:0;"`, the first one needs
  `tl.set('#s1', { opacity: 1 }, 0)`, and `scenes.length === transitions.length + 1`. Scenes not
  in the list toggle with `autoAlpha`, never `visibility` (docs: guides/claude-design-hyperframes).
- The player's `error` event is shown in the caption and logged; `ready` fires with
  `{ duration, compositionWidth, compositionHeight }`. Player methods (`seek`, `play`) before
  `ready` are queued by the player, but read `duration` only after `ready`.
- The player draws its loading card and controls in its shadow DOM; style the example's own
  chrome only. Example CSS (if any) is scoped as usual; most examples need no `style.css`.

## Nested compositions

- **Nested compositions share the parent's document and CSS.** A parent rule `.plan { position:
  absolute }` also hits a `.plan` inside a nested card. Scope every nested rule under
  `[data-composition-id="<id>"]` (as the docs do) and avoid class names the parent uses.
- **Inside a nested copy, bind variables from a script.** In 0.9.104 the direct bindings
  (`data-var-text`, `var(--<id>)`) of a nested composition loaded through `data-composition-src`
  showed the declared defaults, not the host's `data-variable-values`, and the runtime overwrote a
  `--<id>` the nested script set itself. `window.__hyperframes.getVariables()` in the nested
  script does return that copy's values: write them into elements or into a differently named
  property (`--tint`, `--card-accent`), as the docs' card example does (concepts/compositions).
- **Top-level variable values** come from `render --variables` in the docs; a page has no CLI.
  The runtime reads `window.__hfVariables` (in `hyperframe.runtime.iife.js`), so examples that
  play a top-level composition with other values put `<script>window.__hfVariables = {…}</script>`
  before the composition's scripts, standing in for `--variables`. At top level the direct
  bindings work: `data-var-text`, `data-var-src` (http(s), blob: and `data:image/*` on `<img>`)
  and `var(--<id>)` on the root.
- **`data-composition-src` must end in `.html`.** The runtime refuses other paths, so blob: URLs
  never work; `files` serves HTML from memory at a same-origin `.html` URL (shared/files.ts).
- A nested host may be smaller than the frame: give it `data-width`/`data-height` and size and
  place it with the parent's CSS (examples/pricing-cards).

## Slideshow and SDK

- **A slideshow reads its children once, when it connects.** Build `<hyperframes-slideshow>`
  detached: append the JSON island (`<script type="application/hyperframes-slideshow+json">`),
  then `stage.play(html, { parent: deck, paused: true, once: true })`, then append the deck to
  `stage.screen`. Remove the player's `controls`: the deck draws its own navigation. Slides name
  scene compositions (any nested `data-composition-id` except `main` and ids containing
  `caption`/`ambient`); `fragments` are absolute film seconds inside the slide where Next stops.
  The format is typed in `@hyperframes/parsers` (`dist/slideshow.d.ts`); the guide only describes
  it. Cards drive it through `deck.controller` (`next()`, `goToSlide()`, `enterBranch()`, `back()`).
- **The SDK runs in the page** (`@hyperframes/sdk`, linkedom inside): `openComposition(html)` →
  typed edits → `serialize()` → `stage.play()`. Author `data-hf-id`s on everything main.ts edits.
  In 0.9.104 `getElements()` reported `duration: null` for clips that do have `data-duration`.
  `addGsapTween` appends its tween to the composition's own timeline script, so the timeline must
  be built in a plain inline script the SDK can parse.

## Checking in the browser

- On a dev server started with `server.hmr: false`, a new example folder is not routed until a
  restart ("No such example"); the normal `pnpm dev` picks new folders up, though a page opened
  while Vite is still re-bundling dependencies can sit blank for up to a minute.
- Every live card is its own iframe with GSAP and the 0.8 MB runtime; eight at once passed
  caxi's 1.2 GB cap, and 17 cards with `keep=2` did too. Use `/dev/cards.html?pkg=hyperframes&keep=1`
  and at most ~12 slugs per page load; the page heap stays flat at ~90 MB with one live card.
- Any file written under `packages/` makes Vite reload every open page. With other builders
  writing, check pages on a dev server started with `server.hmr: false`.

## Frame adapters, effects and media

- **Never change the DOM inside an `hf-seek` listener without a guard.** A write there (even the
  same text) makes the runtime seek again, and the loop froze Chrome; write only when the value
  differs (`if (el.textContent !== s)`).
- `@hyperframes/core`'s root entry throws in the browser (it imports `node:path`), and the package
  exports no adapters subpath: `createGSAPFrameAdapter` comes from
  `node_modules/@hyperframes/core/dist/adapters/gsap.js` by relative path (adapter-gsap-frames).
- anime.js 4 is not discovered on its own: push each paused instance onto `window.__hfAnime`.
  A composition with no GSAP timeline puts `data-no-timeline` on its root, or the player waits out
  its load limit.
- The d3 adapter only waits for transitions in `window.__hfD3` to end; it never seeks them. A
  scrubbable d3 chart is a pure `draw(t)` called from a GSAP proxy tween's `onUpdate`.
- A `rate` lane in `data-automation` consumes source time by its integral: check it fits the clip.
- `data-motion-blur` smears only during playback; a paused seek is sharp.
- Video clips are recorded in code (`shared/media-clip.ts`, `MediaRecorder`, real time), so they
  record in the full view only and cards show a painted still; audio is synthesised WAV
  (`shared/media-audio.ts`), muted by the stage. `wave-warp`, `displacement-map` and HTML-in-canvas
  need Chrome's experimental `drawElementImage` and are left out.
- WebGL cards (shader transitions, three.js) are heavy under SwiftShader: check at most three at a
  time, and expect the gallery's frame-rate governor to bench them in a headless browser.
