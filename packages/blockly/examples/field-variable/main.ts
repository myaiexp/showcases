// Variable fields that accept any type, only Number or only String
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdvar_untyped',
    message0: 'show %1',
    args0: [{ type: 'field_variable', name: 'V', variable: 'score' }],
    previousStatement: null,
    nextStatement: null,
    colour: 330,
  },
  {
    type: 'fdvar_number_only',
    message0: 'add 1 to number %1',
    args0: [{ type: 'field_variable', name: 'V', variable: 'score', variableTypes: ['Number'], defaultType: 'Number' }],
    previousStatement: null,
    nextStatement: null,
    colour: 330,
  },
  {
    type: 'fdvar_string_only',
    message0: 'shout string %1',
    args0: [{ type: 'field_variable', name: 'V', variable: 'player name', variableTypes: ['String'], defaultType: 'String' }],
    previousStatement: null,
    nextStatement: null,
    colour: 330,
  },
]);
// getFieldValue returns the variable's ID; getVariableName makes a legal, unique name from it.
javascriptGenerator.forBlock['fdvar_untyped'] = (b, g) => `print(${g.getVariableName(b.getFieldValue('V'))});\n`;
javascriptGenerator.forBlock['fdvar_number_only'] = (b, g) => `${g.getVariableName(b.getFieldValue('V'))} += 1;\n`;
javascriptGenerator.forBlock['fdvar_string_only'] = (b, g) => `${g.getVariableName(b.getFieldValue('V'))}.toUpperCase();\n`;

const state = {
  variables: [{ name: 'score', id: 'v-score', type: 'Number' }, { name: 'player name', id: 'v-name', type: 'String' }, { name: 'level', id: 'v-level', type: 'Number' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'fdvar_untyped',
        x: 24,
        y: 24,
        fields: { V: { id: 'v-score' } },
        next: { block: { type: 'fdvar_number_only', fields: { V: { id: 'v-score' } }, next: { block: { type: 'fdvar_string_only', fields: { V: { id: 'v-name' } } } } } },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Open each block\'s variable menu: the typed ones list only their own type.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1300, (i) => {
    const [a, b] = workspace.getAllBlocks(true);
    a!.setFieldValue(['v-score', 'v-level', 'v-name'][i % 3]!, 'V');
    b!.setFieldValue(i % 2 ? 'v-level' : 'v-score', 'V');
  });
  return stage.dispose;
}
