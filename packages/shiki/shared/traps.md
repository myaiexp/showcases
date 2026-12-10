# Shiki traps (shiki 4.6.1)

Read before building an example; add every new trap you hit, newest last in its section.

## How examples are built

- Every example: `const stage = createStage(el, ctx, { height?, hint? })` (shared/stage.ts) and
  `return stage.dispose`. Panes with `stage.pane('xx-name')`, Shiki's HTML on the page with
  `stage.show(target, html)` (DOMPurify fragment; never innerHTML), captions with `stage.say`,
  full-view controls with `stage.button/slider/toggle/select/text` (null in cards).
- Timers and loops only through `stage.every/after/wait/frame/play`; listeners get
  `{ signal: stage.signal }`. A highlighter an example creates is `stage.own(await createHighlighter(…))`
  (it has `dispose()`, which `own` calls).
- The `codeToHtml`/`codeToTokens`/`codeToHast` shorthands from `shiki` share one page-wide
  singleton highlighter that caches every theme and language it loads. Use them freely with
  bundled names, but never dispose it (`getSingletonHighlighter().dispose()`) and never load a
  custom theme or grammar into it: custom themes, grammars and aliases go on the example's own
  `createHighlighter`.
- Cards (`stage.preview`) are ~280×200 with no pointer: show ~8 lines of ≤38 characters, and
  animate (cycle themes, inputs, steps or typing on `stage.every`). Card `pre.shiki` is 10.5px.
- Classes an example adds are prefixed with its own initials (`cm-frame`, `tc-slide`) and its
  style.css is one block under `[data-example='shiki/<slug>']`. No `@keyframes`: use `el.animate()`.
- Everything is bundled: themes and grammars are the package's lazy chunks, so nothing is
  fetched from the network. No URLs in example code.

## Purity

- The docs are `docs/repo/docs/**` (the shiki.style source) plus the `src/` of the companion
  packages and `packages/types/src` (option interfaces with TSDoc). `docs/play.md`, the site's
  Vue components and the repo's tests and fixtures stay out.

## Magic Move

- `@shikijs/magic-move` 4.6.1 ships `dist/web-component.mjs` but its package.json `exports` has no
  `./web-component` entry, so `import '@shikijs/magic-move/web-component'` fails to resolve. Build on
  the documented low-level pair instead: `createMagicMoveMachine` + `codeToKeyedTokens` from
  `/core` and `MagicMoveRenderer` from `/renderer`, on a `<pre class="shiki-magic-move-container">`.
- `MagicMoveRenderer.render()` animates from whatever the container shows: call
  `renderer.replace(previous)` first, as the framework wrappers do. `stagger` is milliseconds per token.

## Custom grammars and themes (types)

- `LanguageRegistration` extends RawGrammar, whose `repository` is required in the types even
  though the load-lang guide's grammars omit it: write `repository: {}` when a grammar has none.
- `ThemeRegistrationRaw` requires `settings`; a VS Code theme file with only `tokenColors` types
  as `ThemeRegistration` (all fields optional), which `loadTheme` takes.
