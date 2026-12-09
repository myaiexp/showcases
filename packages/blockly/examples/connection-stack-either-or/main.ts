// Statement checks that allow flights or trains after a start, but never both
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  // The start block may be followed by either group.
  { type: 'cseo_start', message0: 'start trip', nextStatement: ['air', 'rail'], colour: 120 },
  // Each group's next check only contains its own group, so groups cannot be mixed.
  { type: 'cseo_flight', message0: 'fly to %1', args0: [{ type: 'field_input', name: 'TO', text: 'Oslo' }], previousStatement: 'air', nextStatement: 'air', colour: 210 },
  { type: 'cseo_train', message0: 'train to %1', args0: [{ type: 'field_input', name: 'TO', text: 'Bergen' }], previousStatement: 'rail', nextStatement: 'rail', colour: 20 },
]);
javascriptGenerator.forBlock['cseo_start'] = () => '';
javascriptGenerator.forBlock['cseo_flight'] = (b, g) => `flight(${g.quote_(b.getFieldValue('TO'))});\n`;
javascriptGenerator.forBlock['cseo_train'] = (b, g) => `train(${g.quote_(b.getFieldValue('TO'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'After a flight only flights fit; after a train only trains.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.0 } }));
  const spec: [string, number, number, string?][] = [['cseo_start', 20, 20], ['cseo_flight', 20, 200, 'Oslo'], ['cseo_flight', 20, 250, 'Rome'], ['cseo_train', 240, 200, 'Bergen'], ['cseo_train', 240, 250, 'Lyon']];
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: spec.map(([type, x, y, to]) => ({ type, x, y, fields: to ? { TO: to } : undefined })) } }, workspace);
  const blocks = workspace.getTopBlocks(true) as Blockly.BlockSvg[];
  const [start, f1, f2, t1, t2] = [blocks.find((b) => b.type === 'cseo_start')!, ...blocks.filter((b) => b.type === 'cseo_flight'), ...blocks.filter((b) => b.type === 'cseo_train')];
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const plugs: [Blockly.BlockSvg, Blockly.BlockSvg][] = [[f1!, start], [f2!, f1!], [t1!, f2!], [t1!, start], [t2!, t1!]];
  let n = 0;
  stage.demo(1100, () => {
    const [child, parent] = plugs[n++ % plugs.length]!;
    if (workspace.connectionChecker.canConnect(child.previousConnection!, parent.nextConnection!, false)) {
      if (!child.getParent() && parent.getNextBlock() !== child) parent.nextConnection!.connect(child.previousConnection!);
    }
    if (n % plugs.length === 0) [f1!, f2!, t1!, t2!].forEach((b) => b.unplug());
    stage.say(`${child.type.slice(5)} under ${parent.type.slice(5)}: ${workspace.connectionChecker.canConnect(child.previousConnection!, parent.nextConnection!, false) ? 'allowed' : 'refused'}`);
  });
  return stage.dispose;
}
