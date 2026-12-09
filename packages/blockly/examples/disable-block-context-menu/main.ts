// enableContextMenu: false and block.contextMenu = false
import * as Blockly from 'blockly';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  { type: 'apnomenu_status', message0: 'status LED %1', args0: [{ type: 'field_colour', name: 'C', colour: '#33cc33' }], enableContextMenu: false, previousStatement: null, nextStatement: null, colour: 120 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click each block: only the third has a menu." });
  const toolbox = { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'apnomenu_status' }, { kind: 'block', type: 'text_print' }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as Blockly.utils.toolbox.ToolboxInfo }));
  const make = (type: string, y: number) => Blockly.serialization.blocks.append({ type, x: 60, y }, workspace) as Blockly.BlockSvg;
  const a = make('apnomenu_status', 30);
  const b = make('text_print', 100);
  b.contextMenu = false;
  const c = make('text_print', 170);
  const panel = stage.code('Menu items offered', 240);
  const show = (i: number) => {
    const block = [a, b, c][i % 3]!;
    Blockly.common.setSelected(block);
    panel.textContent = `${['enableContextMenu: false', 'contextMenu = false', 'default menu'][i % 3]}\n\n${block.contextMenu ? menuText(block) : '(no menu)'}`;
  };
  show(0);
  stage.demo(1500, (i) => show(i + 1));

  return stage.dispose;
}
