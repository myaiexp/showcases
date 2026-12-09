// An identity block whose output check follows the block plugged into it
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.Blocks['cgt_same'] = {
  init: function (this: Blockly.Block) {
    this.appendValueInput('V').appendField('same');
    this.setOutput(true, null);
    this.setColour(290);
  },
  // Copy the child's check onto the output so the block "returns" what it holds.
  onchange: function (this: Blockly.Block, e: Blockly.Events.Abstract) {
    if ((this.workspace as Blockly.WorkspaceSvg).isDragging() || e.type !== Blockly.Events.BLOCK_MOVE) return;
    this.setOutput(true, this.getInputTargetBlock('V')?.outputConnection?.getCheck() ?? null);
  },
};
Blockly.defineBlocksWithJsonArray([
  { type: 'cgt_age', message0: 'age %1', args0: [{ type: 'field_number', name: 'N', value: 34 }], output: 'Number', colour: 230 },
  { type: 'cgt_name', message0: 'name %1', args0: [{ type: 'field_input', name: 'S', text: 'Sam' }], output: 'String', colour: 160 },
  { type: 'cgt_birthday', message0: 'wish happy birthday number %1', args0: [{ type: 'input_value', name: 'N', check: 'Number' }], previousStatement: null, nextStatement: null, colour: 20 },
]);
javascriptGenerator.forBlock['cgt_same'] = (b, g) => [g.valueToCode(b, 'V', Order.NONE) || 'null', Order.NONE];
javascriptGenerator.forBlock['cgt_age'] = (b) => [String(b.getFieldValue('N')), Order.ATOMIC];
javascriptGenerator.forBlock['cgt_name'] = (b, g) => [g.quote_(b.getFieldValue('S')), Order.ATOMIC];
javascriptGenerator.forBlock['cgt_birthday'] = (b, g) => `birthday(${g.valueToCode(b, 'N', Order.NONE) || 0});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Put a name in "same", then try the birthday block: the check now says String, so it will not fit.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.0 } }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'cgt_same', x: 20, y: 20 }, { type: 'cgt_age', x: 20, y: 90 }, { type: 'cgt_name', x: 20, y: 140 }, { type: 'cgt_birthday', x: 230, y: 20 }] } }, workspace);
  const get = (t: string) => workspace.getAllBlocks().find((b) => b.type === t)! as Blockly.BlockSvg;
  const same = get('cgt_same');
  const info = stage.code('Output check of "same"', stage.preview ? 230 : 300);
  const show = () => (info.textContent = `getCheck() = ${JSON.stringify(same.outputConnection!.getCheck())}\nfits birthday: ${workspace.connectionChecker.canConnect(same.outputConnection!, get('cgt_birthday').getInput('N')!.connection!, false)}`);
  workspace.addChangeListener(() => show());
  show();
  stage.demo(1500, (i) => {
    const child = [get('cgt_age'), get('cgt_name')][i % 2]!;
    child.unplug();
    same.getInput('V')!.connection!.connect(child.outputConnection!);
    const bd = get('cgt_birthday').getInput('N')!.connection!;
    bd.targetBlock()?.unplug();
    if (workspace.connectionChecker.canConnect(same.outputConnection!, bd, false)) {
      same.unplug();
      bd.connect(same.outputConnection!);
    }
  });
  return stage.dispose;
}
