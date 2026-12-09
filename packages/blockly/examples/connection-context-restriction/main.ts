// A block that must sit inside a loop, enforced by an onchange handler
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LOOPS = new Set(['cgc_each_room']);

Blockly.Blocks['cgc_each_room'] = {
  init: function (this: Blockly.Block) {
    this.appendStatementInput('DO').appendField('for each room');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(120);
  },
};
Blockly.Blocks['cgc_skip_room'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput().appendField('skip this room');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(0);
  },
  // Checks only see the two connections being joined, so context rules go in an event handler.
  onchange: function (this: Blockly.Block, e: Blockly.Events.Abstract) {
    if ((this.workspace as Blockly.WorkspaceSvg).isDragging() || e.type !== Blockly.Events.BLOCK_MOVE || this.isInFlyout) return;
    let p = this.getSurroundParent();
    while (p && !LOOPS.has(p.type)) p = p.getSurroundParent();
    this.setWarningText(p || !this.getParent() ? null : 'Only valid inside a loop.');
    if (!p && this.getParent()) this.unplug(true);
  },
};
Blockly.Blocks['cgc_vacuum'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput().appendField('vacuum');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
  },
};
for (const t of ['each_room', 'skip_room', 'vacuum']) javascriptGenerator.forBlock[`cgc_${t}`] = (b, g) =>
  t === 'each_room' ? `for (const room of rooms) {\n${g.statementToCode(b, 'DO')}}\n` : t === 'skip_room' ? 'continue;\n' : 'vacuum();\n';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Snap "skip this room" under the vacuum outside the loop: it pops out again.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.0 } }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'cgc_each_room', x: 20, y: 20, inputs: { DO: { block: { type: 'cgc_vacuum' } } } }, { type: 'cgc_vacuum', x: 20, y: 200 }, { type: 'cgc_skip_room', x: 250, y: 200 }] } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const skip = workspace.getAllBlocks().find((b) => b.type === 'cgc_skip_room')! as Blockly.BlockSvg;
  const inside = workspace.getAllBlocks().find((b) => b.type === 'cgc_each_room')!.getInputTargetBlock('DO')! as Blockly.BlockSvg;
  const outside = workspace.getTopBlocks().find((b) => b.type === 'cgc_vacuum')! as Blockly.BlockSvg;
  stage.demo(1600, (i) => {
    skip.unplug();
    if (i % 2 === 0) inside.nextConnection!.connect(skip.previousConnection!);
    else {
      outside.nextConnection!.connect(skip.previousConnection!);
      stage.say('placed outside the loop: onchange unplugs it');
    }
  });
  return stage.dispose;
}
