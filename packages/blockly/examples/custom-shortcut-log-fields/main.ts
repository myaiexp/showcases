// register a shortcut with preconditionFn, callback and keyCodes
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a block and press L." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const uid = Math.random().toString(36).slice(2, 7);
  const name = `aplogfields_${uid}`;
  const out = stage.code('Logged fields', 260);
  const log = (block: Blockly.BlockSvg) => {
    const rows: string[] = [];
    for (const input of block.inputList) for (const field of input.fieldRow) if (field.name) rows.push(`${field.name}: ${field.getText()}`);
    out.textContent = `${block.type}\n${rows.join('\n')}`;
  };
  Blockly.ShortcutRegistry.registry.register({
    name,
    preconditionFn: (_ws, scope) => scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace,
    callback: (_ws, _e, _s, scope) => { log(scope.focusedNode as Blockly.BlockSvg); return true; },
    keyCodes: [Blockly.utils.KeyCodes.L],
  });
  stage.onDispose(() => Blockly.ShortcutRegistry.registry.unregister(name));
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.demo(1200, (i) => { const b = blocks()[i % blocks().length]; if (b) { Blockly.getFocusManager().focusNode(b); log(b); } });

  return stage.dispose;
}
