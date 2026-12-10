# Shiki traps (shiki 4.6.1)

Read before building an example; add every new trap you hit, newest last in its section.

## How examples are built

- Every example: `const stage = createStage(el, ctx, { height?, hint? })` (shared/stage.ts) and
  `return stage.dispose`; a Monaco example is `export default shikiMonacoExample(import.meta.url, …)`
  instead (see § Monaco). Panes with `stage.pane('xx-name')`, Shiki's HTML on the page with
  `stage.show(target, html)` (DOMPurify fragment; never innerHTML), captions with `stage.say`,
  full-view controls with `stage.button/slider/toggle/select/text` (null in cards).
- `stage.every` stops calling back once the reader uses any control in the bar, so a full view's
  auto-cycle never fights a choice. Anything that must keep running after that (a replay loop, a
  typing animation the controls only tune) uses `stage.play` or `stage.frame`, or offers a button.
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

- The renderer's real `delayLeave` default is 0.1, not the documented 0 (`defaultOptions` in renderer.ts).
  `renderer.options` is a public mutable object read on every `render()`, so sliders can set `duration`,
  `stagger`, the delays and `easing` between steps.
- `diffCleanup` gets and returns `[op, text][]` (0 keep, -1 remove, 1 add). `diff-match-patch-es` is not
  importable from the gallery root, so write the cleanup yourself (turn a short keep into a remove plus an add).
- `splitTokens`, `enhanceMatching` and `diffCleanup` belong to the machine (`createMagicMoveMachine(fn, options)`),
  `lineNumbers` too and `machine.commit(code, override)` overrides them per step. `machine.reset()` leaves
  nothing to match, so the next step fades in whole.
- Precompiled steps: `JSON.stringify(steps.map((c) => machine.commit(c).current))`. Keys are synced forward
  only, so a wrap-around (last step to first) shares no keys and fades. `renderer.replace(from)` is still needed.

## Stream (4.6.1)

- Without `allowRecalls` the last line is emitted only at `flush`, when the stream closes: a stream that is
  cancelled midway never shows it. `CodeToTokenTransformStream` types its output `ThemedToken | RecallToken`,
  so a sink must test `'recall' in token`.
- A `ReadableStream` whose `pull` awaits `stage.wait` rejects on dispose: catch it and `controller.close()`
  (`stream-kit.ts` `chunkedText`). `pipeTo(sink, { signal })` aborts source and sink together.

## markdown-it

- `markdown-it` 15 ships no types and `@types/markdown-it` is not installed: `shared/markdown-it.d.ts`
  declares the few members used. Its `@shikijs/markdown-it` types still say `MarkdownIt` from that module.
- The default export `markdownItShiki(options)` creates a highlighter it never returns, so it cannot be
  disposed, and without `langs` it registers every bundled language. Pass `langs`, and cache the plugin per
  option set at module level rather than per mount. Everything else uses `fromHighlighter` from
  `@shikijs/markdown-it/core` with an own, owned highlighter.
- `defaultLanguage` / `fallbackLanguage` are typed `BuiltinLanguage | LanguageInput`, which excludes `'text'`
  though the docs default is `'text'`: cast. A fence language that is not loaded and has no `fallbackLanguage`
  makes `md.render` throw.
- The plugin sets `meta.__raw` to the whole info string after the language, which is what
  `transformerMetaHighlight` reads; `parseMetaString(raw, code, lang)` merges its result into `meta`, visible to a
  transformer as `this.options.meta`.
- Rendered links navigate the gallery's hash route: `shared/markdown-view.ts` cancels clicks on `<a>`.

## Monaco (`@shikijs/monaco`, monaco-editor 0.58)

- `shikiToMonaco` rewrites `monaco.editor.setTheme` and `create`, defines every loaded theme and replaces the
  tokens provider of every language Monaco has registered AND the highlighter has loaded: page-wide state, so
  every Monaco example runs in an iframe (`shared/monaco-example.ts`, `monaco-host.ts`, `monaco-frame.html`).
  Monaco keeps one theme per window, so two editors cannot show two themes.
- A language Monaco lacks (zig, nix, gleam, prisma) needs `monaco.languages.register({ id })` before
  `shikiToMonaco`; Shiki's language names are the ids. Check with `monaco.languages.getLanguages()`.
- Avoid typescript, javascript, json, css and html models in a frame: each starts its own language worker.
  `monaco-setup.ts` hands every label the editor worker only.
- Typing with auto-indent (`editor.trigger('keyboard', 'type')`) indents lines itself: leave leading spaces
  out of typed text, or lines end up double-indented.
- Check cards with `&keep=2` and two or three slugs per page; five Monaco cards hit caxi's memory cap.

## Transformers, decorations, grammar state, engines and bundles

- `@shikijs/langs` and `@shikijs/themes` are not top-level packages (pnpm strict), so the docs' `@shikijs/langs/javascript`
  does not resolve. Use shiki's own re-exports with the extension: `shiki/langs/javascript.mjs`,
  `shiki/themes/nord.mjs` (the `./*` export maps to `dist/*`). Same modules, plain `LanguageRegistration[]` / theme object.
- The docs' `createHighlighterCoreSync(...).highlight(code, opts)` does not exist in 4.6.1: the sync highlighter has
  `codeToHtml`, `loadLanguageSync`, `loadThemeSync` and the rest of the core API.
- `matchAlgorithm` defaults to `'v3'` in 4.6.1 (the docs still say `v1`). For `// [!code highlight:2]` alone on a line,
  `v3` counts from the line below, `v1` counts the comment line itself as the first.
- JavaScript engine errors surface at highlight time, not at `createHighlighterCore`. `\K` inside a lookbehind is
  unsupported in strict mode (forgiving: true silently drops the pattern); a class intersection such as
  `[[:alpha:]&&[^aeiou]]` needs `target` ES2024 (or `auto` on a modern browser). All bundled languages compile under ES2018.
- Shiki warns in the console once 10 highlighters exist at the same time: cache highlighters per configuration
  instead of creating one per repaint. `dispose()` twice is safe; a call after it throws "Shiki instance has been disposed".
- `getSingletonHighlighter()` of a bundle made with `createBundledHighlighter` + `createSingletonShorthands` belongs to
  that bundle alone, so `stage.own(await getSingletonHighlighter())` is fine there (never for the `shiki` shorthands).
- `GrammarState.getScopes()` lists only the scopes of the rules on the stack, innermost first: inside an unfinished
  template string the innermost entry is the enclosing `meta.var.expr.js`, not a string scope. `getLastGrammarState` takes
  `codeToTokensBase` output (`ThemedToken[][]`) as well as a hast root.
- Decorations in `preprocess` must be pushed to `options.decorations` (the second argument), and offsets are into the
  untransformed source string. A decoration over a single token puts its properties on that token's span unless `alwaysWrap`.
- `line` hook nodes have `properties.class` as an array once a class was added, a string or undefined before: normalise
  with `[node.properties.class].flat()`. `this.lines`, `this.pre` and `this.code` exist in `root` and later hooks only.
- `transformerRemoveComments` throws unless `includeExplanation` is `true` or `'scopeName'`. `transformerStyleToClass`
  keeps its registry across calls: call `clearRegistry()` before reusing the instance for a fresh `getCSS()`.
- Spreading an `extra` options object after explicit `lang`/`theme` keys is a TS2783 error: keep the defaults in one
  `base` object and spread `base`, then the overrides, then `transformers`.
- `// [\!code ++]` inside a template literal needs the backslash doubled in the source (`\\!code`).

## Custom grammars and themes (types)

- `LanguageRegistration` extends RawGrammar, whose `repository` is required in the types even
  though the load-lang guide's grammars omit it: write `repository: {}` when a grammar has none.
- `ThemeRegistrationRaw` requires `settings`; a VS Code theme file with only `tokenColors` types
  as `ThemeRegistration` (all fields optional), which `loadTheme` takes.
- A custom grammar's `embeddedLangs` are not loaded for it: `createHighlighter({ langs: [myGrammar] })` with
  `embeddedLangs: ['javascript']` throws "Missing languages `javascript`". List them in `langs` too (langs.ts says so).
