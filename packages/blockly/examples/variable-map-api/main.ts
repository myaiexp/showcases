// Creating, renaming and deleting variables through the workspace variable map
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const state = {
  variables: [{ name: 'score', id: 'va-score', type: '' }],
  blocks: { languageVersion: 0, blocks: [{ type: 'variables_set', x: 24, y: 24, fields: { VAR: { id: 'va-score' } }, inputs: { VALUE: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Use the buttons to create, rename and delete variables from code.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const map = workspace.getVariableMap();
  const list = stage.code('getAllVariables()', stage.preview ? 230 : 300);
  const code = stage.code('JavaScript', stage.preview ? 230 : 300);
  const update = () => {
    list.textContent = map.getAllVariables().map((v) => `${v.getName().padEnd(10)} type "${v.getType()}"  id ${v.getId().slice(0, 8)}`).join('\n') || '(none)';
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
  };
  workspace.addChangeListener(() => update());

  const steps = [
    () => map.createVariable('lives', 'Number'),
    () => map.createVariable('player', 'String'),
    () => map.renameVariable(map.getVariable('score')!, 'points'),
    () => map.deleteVariable(map.getVariable('player', 'String')!),
    () => map.renameVariable(map.getVariable('points')!, 'score'),
    () => map.deleteVariable(map.getVariable('lives', 'Number')!),
  ];
  let n = 0;
  const run = () => {
    try {
      steps[n % steps.length]!();
    } finally {
      n++;
      update();
    }
  };
  update();
  stage.button('Next API call', { onClick: run });
  stage.demo(1300, () => {
    run();
  });
  return stage.dispose;
}
