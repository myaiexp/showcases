// createSerializedKey builds Ctrl or Cmd key combinations
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Focus a block; press Ctrl+K to collapse, Shift+K to disable." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const uid = Math.random().toString(36).slice(2, 7);
  const reg = Blockly.ShortcutRegistry.registry;
  const K = Blockly.utils.KeyCodes;
  const names = [`apcollapse_${uid}`, `apdisable_${uid}`];
  const mine = (_ws: Blockly.WorkspaceSvg, scope: { focusedNode?: Blockly.IFocusableNode | null }) => scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace;
  reg.register({ name: names[0]!, keyCodes: [reg.createSerializedKey(K.K, [K.CTRL_CMD])], preconditionFn: mine,
    callback: (_w, _e, _s, scope) => { const b = scope.focusedNode as Blockly.BlockSvg; b.setCollapsed(!b.isCollapsed()); return true; } });
  reg.register({ name: names[1]!, keyCodes: [reg.createSerializedKey(K.K, [K.SHIFT])], preconditionFn: mine,
    callback: (_w, _e, _s, scope) => { const b = scope.focusedNode as Blockly.BlockSvg; b.setDisabledReason(!b.hasDisabledReason('apkey'), 'apkey'); return true; } });
  stage.onDispose(() => names.forEach((n) => reg.unregister(n)));
  stage.code('Key map', 240).textContent = names.map((n) => `${n.split('_')[0]}: ${Object.entries(reg.getKeyMap()).filter(([, v]) => v.includes(n)).map(([k]) => k).join(', ')}`).join('\n');
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.demo(1400, (i) => { const b = blocks()[1 + (i % 3)]; if (b) b.setCollapsed(i % 2 === 0); });

  return stage.dispose;
}
