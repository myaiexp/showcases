// A registered shortcut that copies and pastes in one key
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a block and press D." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const uid = Math.random().toString(36).slice(2, 7);
  const name = `apdup_${uid}`;
  const dup = (block: Blockly.BlockSvg) => {
    const data = Blockly.clipboard.copy(block);
    if (data) Blockly.clipboard.paste(data, workspace, block.getRelativeToSurfaceXY().clone().translate(30, 30) as Blockly.utils.Coordinate);
  };
  Blockly.ShortcutRegistry.registry.register({
    name,
    keyCodes: [Blockly.utils.KeyCodes.D],
    allowCollision: true,
    preconditionFn: (_ws, scope) => scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace,
    callback: (_ws, _e, _s, scope) => { dup(scope.focusedNode as Blockly.BlockSvg); return true; },
  });
  stage.onDispose(() => Blockly.ShortcutRegistry.registry.unregister(name));
  stage.demo(1500, (i) => { const t = workspace.getTopBlocks(true)[1]; if (t && i < 4) dup(t); });

  return stage.dispose;
}
