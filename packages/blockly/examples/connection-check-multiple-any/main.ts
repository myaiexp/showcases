// Inputs that accept several types, any type, or one, tested with a fit matrix
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  { type: 'ccm_number', message0: 'steps today', output: 'Number', colour: 230 },
  { type: 'ccm_text', message0: 'greeting', output: 'String', colour: 160 },
  { type: 'ccm_flag', message0: 'door open?', output: 'Boolean', colour: 210 },
  { type: 'ccm_display', message0: 'show on display %1', args0: [{ type: 'input_value', name: 'V', check: ['Number', 'String'] }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'ccm_log', message0: 'log anything %1', args0: [{ type: 'input_value', name: 'V' }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'ccm_budget', message0: 'spend %1', args0: [{ type: 'input_value', name: 'V', check: 'Number' }], previousStatement: null, nextStatement: null, colour: 20 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag the value blocks onto the three statement blocks.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 0.9 } }));
  const at = (type: string, x: number, y: number) => ({ type, x, y });
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [at('ccm_display', 20, 20), at('ccm_log', 20, 70), at('ccm_budget', 20, 120), at('ccm_number', 220, 20), at('ccm_text', 220, 70), at('ccm_flag', 220, 120)] } }, workspace);
  const blocks = (t: string) => workspace.getAllBlocks().find((b) => b.type === t)! as Blockly.BlockSvg;
  const sinks = ['ccm_display', 'ccm_log', 'ccm_budget'].map(blocks);
  const sources = ['ccm_number', 'ccm_text', 'ccm_flag'].map(blocks);
  const matrix = stage.code('Does it fit? (rows: value, columns: input)', stage.preview ? 240 : 330);
  matrix.textContent = ['', ...sinks.map((s) => s.type.slice(4))].map((s) => s.padEnd(9)).join('') + '\n' +
    sources.map((src) => src.type.slice(4).padEnd(9) + sinks.map((s) => (workspace.connectionChecker.canConnect(src.outputConnection!, s.getInput('V')!.connection!, false) ? 'yes' : 'no').padEnd(9)).join('')).join('\n');
  let n = 0;
  stage.demo(900, () => {
    const src = sources[n % 3]!;
    const sink = sinks[Math.floor(n / 3) % 3]!;
    n++;
    const conn = sink.getInput('V')!.connection!;
    conn.targetBlock()?.unplug();
    if (workspace.connectionChecker.canConnect(src.outputConnection!, conn, false)) {
      src.unplug();
      conn.connect(src.outputConnection!);
    }
    else src.moveBy(0, 0);
  });
  return stage.dispose;
}
