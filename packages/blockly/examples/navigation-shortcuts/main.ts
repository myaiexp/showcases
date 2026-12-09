// registerNavigationShortcuts adds Home, End, paging and more
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Focus a block and press Home, End, Page Up or Page Down." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const registry = Blockly.ShortcutRegistry.registry;
  // Page-wide registry: remember what the call adds so it can be taken out again.
  const before = new Set(Object.keys(registry.getRegistry()));
  Blockly.ShortcutItems.registerNavigationShortcuts();
  const added = Object.keys(registry.getRegistry()).filter((k) => !before.has(k));
  stage.onDispose(() => added.forEach((k) => registry.unregister(k)));
  stage.code('Shortcuts added', 260).textContent = added.join('\n') || '(already registered)';
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.demo(1200, (i) => { const b = blocks()[i % blocks().length]; if (b) Blockly.getFocusManager().focusNode(b); });

  return stage.dispose;
}
