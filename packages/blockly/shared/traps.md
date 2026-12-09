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
- **Selection is page-wide.** `Blockly.common.getSelected()` returns the last block selected in
  *any* workspace, and selecting in one card fires a deselect `SELECTED` event in another. Read
  `(e as Blockly.Events.Selected).newElementId` and look it up in your own workspace.
- **`ContextMenuRegistry.getContextMenuOptions` needs `scope.block` or `scope.workspace`** as
  well as `focusedNode` to list the built-in items. Options pushed in `configureContextMenu`
  need `id`, `scope` and `weight`.
- **`ShortcutRegistry.register` throws on a mapped key or a registered name.** D and G are taken
  by built-ins (`allowCollision: true`). `registerNavigationShortcuts()` has no unregister.
- **`@blockly/toolbox-search` registers one shortcut name, `startSearch`, per search category**,
  and its dispose unregisters that name whoever owns it, so a card must give it up at once
  (`plugin-toolbox-search`). Only one example uses the plugin.
- **`@blockly/block-plus-minus` replaces `controls_if`, `text_join`, `lists_create_with` and
  the `procedures_def*` blocks and their extensions on import**; `block-plugin-plus-minus`
  snapshots the core versions first and swaps them in and out, reference-counted, per mount.
  `@blockly/block-shareable-procedures` reuses the core procedure type names the same way
  (`procedures-shareable-model`). Blocks other cards create while either is mounted get the
  plugin's version.
- **`registerContinuousToolbox()` overrides the `category` toolbox item and the `block` flyout
  inflater page-wide** and throws if called twice; `plugin-continuous-toolbox` restores the
  stock classes right after its `inject`.
- **The backpack plugin registers five context-menu items and a serializer**: pass
  `skipSerializerRegistration: true` and unregister the items on dispose. Its `types` field
  points at a missing file, so import `@blockly/workspace-backpack/dist/index.js`.
- **Plugins without types**: `fixed-edges`, `disable-top-blocks`, `plugin-modal`,
  `suggested-blocks`, `plugin-strict-connection-checker` and `plugin-typed-variable-modal`
  ship no `.d.ts`; each example declares the module in its own folder (one per plugin).
- **The Modal README is wrong**: the constructor is `new Modal(title, workspace)`.
- **Toolbox JSON types reject `cssConfig`, `web-class`, `callbackKey` and `toolboxitemid`**,
  which the docs use; cast through `unknown`.
- **`Blockly.utils.colour` names are the HTML4 set**: `'crimson'` throws, `'maroon'` works.
- **`moveBy`/`moveTo` and `Block.connect` throw "Block has parent"** on an attached block:
  move top blocks only, `unplug()` before connecting elsewhere.
- **`VariableMap.getVariable(name)` looks in type `''`**: pass the type for typed variables.
  Deleting a variable deletes the blocks that use it.
- **`FieldColour` is not in core 13**: it is `@blockly/field-colour` (`registerFieldColour()`).
- **`@blockly/block-dynamic-connection` defines `dynamic_*` blocks without generators.**
- **Renderer class names are minified**, so `row.constructor.name` is meaningless; inspect
  `topRow`, `bottomRow` and `hasStatement`.
- **Vite reloads every open page when a file under `packages/` changes**, so a `/dev/cards.html`
  run during edits comes back empty; check cards when nothing is being written.
- **Card demos fight the reader in the full view.** A timer that selects, moves or edits blocks
  undoes what the reader is doing. Use `stage.demo(ms, fn)` for scripted demos: it runs for a
  card's whole life and, in the full view, stops at the first pointer or key press in the stage.
  `stage.every` is for simulations that should keep running (`smart-home`'s clock).
