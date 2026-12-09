// The same block drawn with inline inputs, then with external inputs
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// inputsInline is optional in JSON; leaving it out lets Blockly guess.
Blockly.defineBlocksWithJsonArray([
  {
    type: 'bdie_drone_move',
    message0: 'fly drone to x %1 y %2 at speed %3',
    args0: [
      { type: 'input_value', name: 'X', check: 'Number' },
      { type: 'input_value', name: 'Y', check: 'Number' },
      { type: 'input_value', name: 'SPEED', check: 'Number' },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 200,
  },
]);

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const state = {
  blocks: { languageVersion: 0, blocks: [{ type: 'bdie_drone_move', x: 24, y: 20, inputs: { X: num(40), Y: num(15), SPEED: num(3) } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Toggle the control, or right-click the block and pick Inline/External Inputs.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const block = workspace.getTopBlocks()[0]!;

  const set = (inline: boolean) => {
    block.setInputsInline(inline);
    stage.say(`setInputsInline(${inline}) -> getInputsInline() = ${block.getInputsInline()}`);
  };
  set(false);
  const toggle = stage.toggle('Inline inputs', { checked: false, onChange: set });
  // Cards flip it on a timer; the full view lets the reader do it.
  if (stage.preview) stage.every(1800, (i) => set(i % 2 === 1));
  else workspace.addChangeListener((e) => e.type === Blockly.Events.BLOCK_CHANGE && toggle?.set(block.getInputsInline()));
  return stage.dispose;
}
