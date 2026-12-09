// A search category that filters every block in the toolbox
import * as Blockly from 'blockly';
import { program, toolbox as base } from '../../shared/sample.ts';
import '@blockly/toolbox-search';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press Ctrl+B or click Search and type \"print\"." });
  const toolbox = { kind: 'categoryToolbox', contents: [...(base.contents as object[]), { kind: 'search', name: 'Search', contents: [] }] };
  // The search category registers one page-wide Ctrl+B shortcut, 'startSearch', and its dispose
  // unregisters that name whoever owns it. A card has no keyboard, so it gives the name up at
  // once, and on dispose puts back any 'startSearch' a full view registered meanwhile.
  const registry = Blockly.ShortcutRegistry.registry;
  let other: Blockly.ShortcutRegistry.KeyboardShortcut | undefined;
  if (stage.preview) {
    stage.own({ dispose: () => other && !registry.getRegistry()['startSearch'] && registry.register(other) });
    stage.onDispose(() => (other = registry.getRegistry()['startSearch']));
  }
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as Blockly.utils.toolbox.ToolboxInfo }));
  if (stage.preview) registry.unregister('startSearch');
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1700, () => tb.setSelectedItem(tb.getToolboxItems().at(-1) ?? null));

  return stage.dispose;
}
