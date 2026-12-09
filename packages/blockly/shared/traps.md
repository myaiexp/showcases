# blockly traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All checked against `blockly` 13.5.1 and
the `@blockly/*` plugins at 13.5.1 (published in lockstep from the same monorepo).

- **`media` defaults to static.blockly.com.** Zoom and trashcan sprites, drag cursors,
  comment and bubble icons and sounds load from it. `scripts/vite/blockly-media.ts`
  serves `blockly/media` at `<base>/blockly-media/` and `stage.options` passes it. The
  CSS that references the sprites and cursors is injected once per page, from the first
  workspace's `media`, so every `inject` spreads `...stage.options` first.
- **Most registries are page-wide.** `Blockly.Blocks` (block definitions), each
  generator's `forBlock`, `Blockly.registry` (fields, renderers, themes, toolbox items,
  plugins), `Blockly.Extensions`, `ContextMenuRegistry.registry`,
  `ShortcutRegistry.registry`, `serialization.registry`, `Blockly.Msg`,
  `Blockly.dialog`, `Blockly.Css.register` and `Theme.defineTheme` all reach every
  workspace on the page, including other examples' cards. Rules:
  - Define blocks, block-code generators, extensions, mixins, fields, renderers and themes
    at **module level** (runs once per page), under names no other example uses. Never
    reuse a built-in block type or a name another example defines.
  - Context-menu items, shortcuts and serializers are registered **inside mount** with an
    id unique to that mount, scoped to the example's workspace in their precondition or
    callback, and unregistered on dispose (`stage.onDispose`).
  - Never call `Blockly.setLocale`, assign an existing `Blockly.Msg` key, or replace
    `Blockly.dialog` handlers. New, example-prefixed `Msg` keys are fine.
  - Generator-wide settings (`STATEMENT_PREFIX`, `INFINITE_LOOP_TRAP`, `INDENT`…) on the
    shared `javascriptGenerator` etc. are set only around one synchronous
    `workspaceToCode` and restored in `finally`.
  - No `Blockly.Css.register`: put CSS in the example's scoped `style.css`.
- **`Blockly.defineBlocksWithJsonArray` on a defined type only warns** ("overwrites
  previous definition"); `Blockly.Extensions.register` on a registered name throws, and
  `Blockly.registry.register` throws for a different class under the same name. Module
  level avoids both.
- **Running generated code**: the docs offer `eval` (prototype only) or JS-Interpreter.
  The repo bans `eval`, so examples use `js-interpreter` (the npm build of Neil Fraser's
  JS-Interpreter, typed in `shared/js-interpreter.d.ts`). Set `interpreter.REGEXP_MODE = 1`:
  the default 2 starts a Web Worker for every regular expression. The text_print block
  generates `window.alert(…)`; the sandbox's `window` is its global object, so
  `setProperty(globalObject, 'alert', …)` catches it. Importing it sets `globalThis.acorn`.
- **`WorkspaceSvg` has no `isDisposed()`** in 13.5.1, though `Block` has `isDeadOrDying()`.
- **Blockly only resizes on window resize.** A pane opening beside the workspace needs
  `Blockly.svgResize(ws)`; the stage does it for every owned workspace with a ResizeObserver.
- **Cards draw at twice the size and scale by 0.5** (the stage's `inner` box), so write
  options for the full-size workspace. Cards take no pointer input: show interaction by
  calling the API on a timer (`stage.every`), e.g. `highlightBlock`, `setFieldValue`,
  `scroll`, `zoomCenter`, appending blocks from JSON.
