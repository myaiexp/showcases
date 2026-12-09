// DisableTopBlocks disables stray stacks and re-enables them on connect
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { DisableTopBlocks } from '@blockly/disable-top-blocks';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a print block into empty space: it greys out." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  workspace.addChangeListener(Blockly.Events.disableOrphans);
  const plugin = new DisableTopBlocks();
  plugin.init();
  stage.onDispose(() => plugin.dispose());
  let n = 0;
  stage.demo(1500, () => { Blockly.serialization.blocks.append({ ...print('orphan ' + ++n), x: 300, y: 30 + (n % 5) * 50 }, workspace); });

  return stage.dispose;
}
