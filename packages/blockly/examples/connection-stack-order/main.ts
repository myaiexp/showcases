// Statement checks that force prep, then any cook steps, then serve
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// previousStatement lists what the block IS; nextStatement lists what may FOLLOW it.
Blockly.defineBlocksWithJsonArray([
  { type: 'cso_prep', message0: 'prep: chop onions', previousStatement: null, nextStatement: ['cook', 'serve'], colour: 90 },
  // The middle block's next check repeats its own previous check, so cook steps can repeat.
  { type: 'cso_fry', message0: 'cook: fry', previousStatement: 'cook', nextStatement: ['cook', 'serve'], colour: 20 },
  { type: 'cso_simmer', message0: 'cook: simmer', previousStatement: 'cook', nextStatement: ['cook', 'serve'], colour: 20 },
  { type: 'cso_serve', message0: 'serve hot', previousStatement: 'serve', colour: 340 },
]);
for (const t of ['prep', 'fry', 'simmer', 'serve']) javascriptGenerator.forBlock[`cso_${t}`] = () => `${t}();\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Try to put "serve hot" first, or a cook step after serving.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.0 } }));
  const spec: [string, number, number][] = [['cso_prep', 20, 20], ['cso_fry', 20, 90], ['cso_simmer', 20, 130], ['cso_serve', 240, 20]];
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: spec.map(([type, x, y]) => ({ type, x, y })) } }, workspace);
  const get = (t: string) => workspace.getAllBlocks().find((b) => b.type === t)! as Blockly.BlockSvg;
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const log = stage.code('Attempts', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const lines: string[] = [];
  // [child, parent]: the child's previous connection goes under the parent's next connection.
  const tries: [string, string][] = [['cso_fry', 'cso_prep'], ['cso_serve', 'cso_prep'], ['cso_simmer', 'cso_fry'], ['cso_prep', 'cso_serve'], ['cso_serve', 'cso_simmer']];
  stage.demo(1300, (i) => {
    const [c, p] = tries[i % tries.length]!;
    const child = get(c!);
    const parent = get(p!);
    const ok = workspace.connectionChecker.canConnect(child.previousConnection!, parent.nextConnection!, false);
    if (ok && !(child.getParent() || parent.getParent() === child)) parent.nextConnection!.connect(child.previousConnection!);
    lines.unshift(`${c!.slice(4)} under ${p!.slice(4)}: ${ok ? 'allowed' : 'refused'}`);
    log.textContent = lines.slice(0, 8).join('\n');
    if (i % 5 === 4) workspace.getAllBlocks().forEach((b) => b.unplug());
  });
  return stage.dispose;
}
