// One block generated with safe, optimal and wrong operator precedence
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([{ type: 'cgp_negate_plus_two', message0: '- %1 + 2', args0: [{ type: 'input_value', name: 'INNER' }], output: 'Number', colour: 230 }]);

type Mode = 'safe' | 'optimal' | 'wrong';
let mode: Mode = 'optimal'; // read by the generator; each mount sets it around one call

javascriptGenerator.forBlock['cgp_negate_plus_two'] = (block, generator) => {
  if (mode === 'safe') {
    // Always correct: protect every inner block and tell outer blocks to protect this one.
    return [`-${generator.valueToCode(block, 'INNER', Order.ATOMIC) || '0'} + 2`, Order.NONE];
  }
  if (mode === 'wrong') {
    // Claims nothing needs protecting: sums slip through unwrapped.
    return [`-${generator.valueToCode(block, 'INNER', Order.NONE) || '0'} + 2`, Order.ATOMIC];
  }
  // Optimal: '-' is the strongest operator acting on the inner code, '+' the weakest in ours.
  return [`-${generator.valueToCode(block, 'INNER', Order.UNARY_NEGATION) || '0'} + 2`, Order.ADDITION];
};

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const state = {
  blocks: {
    languageVersion: 0,
    blocks: [{ type: 'math_arithmetic', x: 24, y: 24, fields: { OP: 'MULTIPLY' }, inputs: { A: num(3), B: { block: { type: 'cgp_negate_plus_two', inputs: { INNER: { block: { type: 'math_arithmetic', fields: { OP: 'ADD' }, inputs: { A: num(5), B: num(2) } } } } } } } }],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 400, hint: 'Compare modes: "wrong" produces code that no longer means what the blocks mean.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  let current: Mode = 'optimal';
  // `mode` is read during one synchronous workspaceToCode and put back right after.
  const update = () => {
    mode = current;
    try {
      code.textContent = `// mode: ${current}\n` + javascriptGenerator.workspaceToCode(workspace);
    } finally {
      mode = 'optimal';
    }
  };
  const set = (m: Mode) => {
    current = m;
    update();
  };
  stage.select('Precedence', { options: (['safe', 'optimal', 'wrong'] as Mode[]).map((m) => ({ label: m, value: m })), value: 'optimal', onChange: set });
  update();
  stage.demo(1800, (i) => set((['safe', 'optimal', 'wrong'] as Mode[])[i % 3]!));
  return stage.dispose;
}
