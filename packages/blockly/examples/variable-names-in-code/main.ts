// Awkward variable names turned into legal identifiers by getVariableName
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['player score', '3rd place', 'class', 'naïve résumé', 'x'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Rename a variable in the block menu to something awkward and read the code.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1 } }));
  const variables = NAMES.map((name, i) => ({ name, id: `vn${i}` }));
  const blocks = NAMES.map((_, i) => ({ type: 'variables_set', fields: { VAR: { id: `vn${i}` } }, inputs: { VALUE: { shadow: { type: 'math_number', fields: { NUM: i } } } } }));
  // Chain the setters into one stack.
  const stack = blocks.reduceRight<object | undefined>((next, b) => (next ? { ...b, next: { block: next } } : b), undefined) as object;
  Blockly.serialization.workspaces.load({ variables, blocks: { languageVersion: 0, blocks: [{ ...stack, x: 24, y: 24 }] } }, workspace);

  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const awkward = ['my total', 'for', 'ünïcode', 'return', '9 lives'];
  stage.demo(1500, (i) => {
    const v = workspace.getVariableMap().getAllVariables()[i % NAMES.length]!;
    workspace.getVariableMap().renameVariable(v, awkward[i % awkward.length]! + (i > 4 ? ` ${i}` : ''));
  });
  return stage.dispose;
}
