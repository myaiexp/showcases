// A define-with-return function called inside an expression
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const v = (id: string) => ({ block: { type: 'variables_get', fields: { VAR: { id } } } });
const state = {
  variables: [{ name: 'radius', id: 'pr-r' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'procedures_defreturn',
        x: 24,
        y: 24,
        fields: { NAME: 'circle area' },
        extraState: { params: [{ name: 'radius', id: 'pr-r' }] },
        // RETURN is the value input after "return".
        inputs: { RETURN: { block: { type: 'math_arithmetic', fields: { OP: 'MULTIPLY' }, inputs: { A: { block: { type: 'math_constant', fields: { CONSTANT: 'PI' } } }, B: { block: { type: 'math_arithmetic', fields: { OP: 'POWER' }, inputs: { A: v('pr-r'), B: num(2) } } } } } } },
      },
      {
        type: 'text_print',
        x: 24,
        y: 170,
        inputs: { TEXT: { block: { type: 'procedures_callreturn', extraState: { name: 'circle area', params: ['radius'] }, inputs: { ARG0: num(3) } } } },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'The call block has an output, so it plugs into other blocks like any value.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 250 : 340);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1300, (i) => {
    const call = workspace.getAllBlocks().find((b) => b.type === 'procedures_callreturn')!;
    call.getInputTargetBlock('ARG0')?.setFieldValue(String(1 + (i % 6)), 'NUM');
  });
  return stage.dispose;
}
