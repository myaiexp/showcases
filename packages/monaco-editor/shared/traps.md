# monaco-editor traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **Worker paths (0.58.0).** `docs/integrate-esm.md` imports workers from
  `monaco-editor/esm/vs/...`, but the package's `exports` map only exposes `./*` →
  `./esm/vs/*.js`, so the real specifiers are `monaco-editor/editor/editor.worker.js?worker`
  and `monaco-editor/language/<json|css|html|typescript>/<x>.worker.js?worker`. Vite's
  dependency scan fails for the whole repo (every gallery loses pre-bundling) when one of
  these is wrong. `shared/setup.ts` sets `MonacoEnvironment.getWorker` once per window.
- **One theme per window.** `monaco.editor.setTheme`, `defineTheme` + the `theme` creation
  option all go to one theme service: every editor in the window restyles. The gallery page
  stays on `vs-dark` (setup.ts). An example that sets a theme runs with `{ frame: true }`.
- **Other window-wide state.** Language registrations (`languages.register`, Monarch
  tokenizers, language configurations), every `languages.register*Provider` (a hover or
  code-lens provider for `'javascript'` would show up in every JavaScript card), the
  language-service defaults (`monaco.typescript.typescriptDefaults`, `monaco.json.jsonDefaults`,
  `monaco.css.cssDefaults`, `monaco.html.htmlDefaults`), `monaco.editor.addKeybindingRule(s)`,
  `monaco.editor.addCommand`, `registerCommand`, `registerLinkOpener` and
  `registerEditorOpener`: all need `{ frame: true }`. `test/monaco-editor-offline.test.ts`
  fails them in a page example. Inside a frame they still go through `stage.own(...)` when
  they return a disposable, so the full view's cleanup is complete.
- **Language-service namespaces moved (0.55+).** `monaco.languages.typescript/json/css/html`
  are now top-level `monaco.typescript`, `monaco.json`, `monaco.css`, `monaco.html`
  (CHANGELOG 0.55.0). Older snippets in the CHANGELOG still use the nested names.
- **Model URIs are unique per window.** `createModel` with a URI that a live model already
  has throws. In-page examples build URIs from their slug (`file:///<slug>/main.ts`); framed
  ones have a window to themselves. A model passed as `model:` is not disposed with its
  editor: own it separately. A model made from `value:` is.
- **Undo after scripted typing.** `stage.type` sends one `type` trigger per character, and
  Enter starts a new undo stop, so one `undo` does not take back a typed block. Cards that
  loop reset with `model.setValue(start)` (which also clears the undo stack) instead.
- **Widgets in cards work without focus.** `editor.trigger(src, 'editor.action.triggerSuggest', {})`,
  `'editor.action.showHover'`, the find widget and peek views all open in an unfocused
  card. Do not call `editor.focus()` in a card: it moves the page's focus. Quick input
  (the F1 palette, `editor.action.quickCommand`, quick outline) is the exception: it throws
  "Quick input service needs a focused editor" in an unfocused card, and the quick outline
  closes at once, so they are full view only. Word highlights (`occurrencesHighlight`, a
  document-highlight provider) are never requested in an unfocused editor either.
- **`monaco.lsp`** (0.55+) is a language-server client: it needs a server over a
  connection, so the gallery leaves it out.
- **Markdown images (0.58.0).** Hovers and suggestion details no longer load remote images
  unless `markdownImages.allowedOrigins` allows them; `data:` images still show.
- **Workers per window.** A framed example is a window of its own, so a `javascript`,
  `typescript`, `json`, `css` or `html` model in it starts that frame's own language worker
  (the TypeScript one is hundreds of MB). Framed examples use worker-free languages (a
  registered one, or Monarch-only built-ins such as `python`, `markdown`, `ini`) unless the
  language service is their subject. In the gallery page one worker per language is shared.
- **Checking cards in caxi (0.58.0, `pnpm dev`).** caxi's Chrome runs with a debugger
  attached and is killed at 1.2 GB; dev-mode Monaco plus the page's language workers already
  takes it near 1 GB. Use `/dev/cards.html?...&keep=2` and at most ~8 slugs per page, and
  re-open after a crash. The production build is far lighter.
- **Diff editors in cards.** Two columns at 280px are unreadable. With the default
  `useInlineViewWhenSpaceIsLimited`, `renderSideBySideInlineBreakpoint: 600` keeps two columns
  in the full view and shows the inline view in cards.
- **A wrong action id rejects later.** `editor.trigger(src, id, {})` with an unknown id (e.g.
  `selectAll` for `editor.action.selectAll`, `editor.action.startFindReplace` for
  `editor.action.startFindReplaceAction`) rejects asynchronously, and /dev/cards files it as an
  unhandled rejection under whichever card is mounting then. Ids come from
  `editor.getSupportedActions()` or the contrib sources in `node_modules/monaco-editor`.
- **`applyEdits` skips undo.** `model.applyEdits` is not on the undo stack (as monaco.d.ts
  says), so `undo` does nothing after it; `applyEdits(edits, true)` returns the inverse edits.
- **`getTypeScriptWorker()` right after the first model (0.58.0)** rejects with "TypeScript
  not registered!": the mode registers asynchronously. Retry after `stage.wait(200)`.
- **Colour swatches everywhere.** The default colour detector runs in every language, so text
  like `#108` gets a swatch and a picker hover; `colorDecorators: false` turns it off.
- **Monarch `brackets` type (0.58.0).** The Monarch page allows 3-element arrays, but
  `IMonarchLanguage.brackets` is typed as `{ open, close, token }` objects only.
