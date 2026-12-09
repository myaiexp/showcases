// Outputs carrying a type and its supertype, tried against typed inputs
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  // An output lists everything the block "is": a Dog is a Dog and an Animal.
  { type: 'ccs_dog', message0: 'dog %1', args0: [{ type: 'field_input', name: 'N', text: 'Rex' }], output: ['Dog', 'Animal'], colour: 30 },
  { type: 'ccs_cat', message0: 'cat %1', args0: [{ type: 'field_input', name: 'N', text: 'Tom' }], output: ['Cat', 'Animal'], colour: 330 },
  { type: 'ccs_animal', message0: 'some animal', output: 'Animal', colour: 100 },
  { type: 'ccs_feed_any', message0: 'feed %1', args0: [{ type: 'input_value', name: 'WHO', check: 'Animal' }], previousStatement: null, nextStatement: null, colour: 60 },
  { type: 'ccs_walk', message0: 'walk %1', args0: [{ type: 'input_value', name: 'WHO', check: 'Dog' }], previousStatement: null, nextStatement: null, colour: 60 },
  // Parameterized types: List<Number> is also a List.
  { type: 'ccs_numbers', message0: 'list of numbers', output: ['List<Number>', 'List'], colour: 260 },
  { type: 'ccs_words', message0: 'list of words', output: ['List<String>', 'List'], colour: 160 },
  { type: 'ccs_sum', message0: 'sum of %1', args0: [{ type: 'input_value', name: 'L', check: 'List<Number>' }], output: 'Number', colour: 260 },
  { type: 'ccs_count', message0: 'count of %1', args0: [{ type: 'input_value', name: 'L', check: 'List' }], output: 'Number', colour: 260 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'Try the dog in "walk", the animal in "walk", then the word list in "sum".' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 0.85 } }));
  const spec: [string, number, number][] = [['ccs_feed_any', 20, 20], ['ccs_walk', 20, 70], ['ccs_sum', 20, 120], ['ccs_count', 20, 170], ['ccs_dog', 260, 20], ['ccs_cat', 260, 70], ['ccs_animal', 260, 120], ['ccs_numbers', 260, 170], ['ccs_words', 260, 220]];
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: spec.map(([type, x, y]) => ({ type, x, y })) } }, workspace);
  const b = (t: string) => workspace.getAllBlocks().find((x) => x.type === t)! as Blockly.BlockSvg;
  const pairs: [string, string, string][] = [['ccs_dog', 'ccs_feed_any', 'WHO'], ['ccs_animal', 'ccs_walk', 'WHO'], ['ccs_dog', 'ccs_walk', 'WHO'], ['ccs_words', 'ccs_sum', 'L'], ['ccs_numbers', 'ccs_count', 'L'], ['ccs_numbers', 'ccs_sum', 'L']];
  const log = stage.code('Attempts', stage.preview ? 240 : 330);
  const lines: string[] = [];
  stage.demo(1200, (i) => {
    const [src, sink, input] = pairs[i % pairs.length]!;
    const conn = b(sink!).getInput(input!)!.connection!;
    const out = b(src!).outputConnection!;
    conn.targetBlock()?.unplug();
    const ok = workspace.connectionChecker.canConnect(out, conn, false);
    if (ok) {
      out.getSourceBlock().unplug();
      conn.connect(out);
    }
    lines.unshift(`${src!.slice(4)} [${out.getCheck()}] into ${sink!.slice(4)} [${conn.getCheck()}]: ${ok ? 'ok' : 'refused'}`);
    log.textContent = lines.slice(0, 8).join('\n');
  });
  return stage.dispose;
}
