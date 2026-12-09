// A mutator with only serialization hooks and plus and minus buttons
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NS = 'http://www.w3.org/2000/svg';
const sym = (d: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="${NS}" width="16" height="16"><circle cx="8" cy="8" r="8" fill="#fff" fill-opacity=".85"/><path d="${d}" stroke="#333" stroke-width="2"/></svg>`)}`;
const PLUS = sym('M4 8h8M8 4v8');
const MINUS = sym('M4 8h8');

const MIXIN = {
  guests_: 2,
  // No decompose/compose, so no gear icon: only the two hooks that save and load the shape.
  saveExtraState(this: any) {
    return { guests: this.guests_ };
  },
  loadExtraState(this: any, state: { guests: number }) {
    this.guests_ = state.guests;
    this.updateShape_();
  },
  updateShape_(this: any) {
    for (let i = 0; this.getInput(`G${i}`); i++);
    for (let i = 0; i < this.guests_; i++) if (!this.getInput(`G${i}`)) this.appendValueInput(`G${i}`).setCheck('String').setAlign(Blockly.inputs.Align.RIGHT).appendField('guest');
    for (let i = this.guests_; this.getInput(`G${i}`); i++) this.removeInput(`G${i}`);
  },
  add(this: any) {
    this.guests_ = Math.min(this.guests_ + 1, 6);
    this.updateShape_();
  },
  remove(this: any) {
    this.guests_ = Math.max(this.guests_ - 1, 0);
    this.updateShape_();
  },
};
// The helper function adds the buttons to each new block.
Blockly.Extensions.registerMutator('mcu_mutator', MIXIN, function (this: any) {
  this.getInput('BUTTONS').appendField(new Blockly.FieldImage(PLUS, 16, 16, '+', () => this.add())).appendField(new Blockly.FieldImage(MINUS, 16, 16, '-', () => this.remove()));
  this.updateShape_();
});
Blockly.defineBlocksWithJsonArray([
  { type: 'mcu_party', message0: 'invite to the party %1', args0: [{ type: 'input_dummy', name: 'BUTTONS' }], previousStatement: null, nextStatement: null, mutator: 'mcu_mutator', colour: 330 },
]);
javascriptGenerator.forBlock['mcu_party'] = (b: any, g) => {
  const names = Array.from({ length: b.guests_ }, (_, i) => g.valueToCode(b, `G${i}`, Order.NONE) || "'?'");
  return `invite([${names.join(', ')}]);\n`;
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Click + and - on the block to change how many guests it takes.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const names = ['Ada', 'Grace', 'Alan'].map((t) => ({ block: { type: 'text', fields: { TEXT: t } } }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'mcu_party', x: 24, y: 24, extraState: { guests: 3 }, inputs: { G0: names[0], G1: names[1], G2: names[2] } }] } }, workspace);
  const block = workspace.getTopBlocks()[0]! as any;
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const json = stage.code('extraState', stage.preview ? 220 : 280);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block)?.extraState);
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => {
    if (i % 6 < 3) block.remove();
    else block.add();
    update();
  });
  return stage.dispose;
}
