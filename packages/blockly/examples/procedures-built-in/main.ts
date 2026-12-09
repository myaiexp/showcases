// The core define and call procedure blocks with a Functions category
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const say = (t: string) => ({ shadow: { type: 'text', fields: { TEXT: t } } });
const state = {
  variables: [{ name: 'who', id: 'pb-who' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'procedures_defnoreturn',
        x: 24,
        y: 24,
        fields: { NAME: 'greet' },
        // The definition's parameters are saved as its extraState.
        extraState: { params: [{ name: 'who', id: 'pb-who' }] },
        inputs: { STACK: { block: { type: 'text_print', inputs: { TEXT: { block: { type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: say('Hello, '), ADD1: { block: { type: 'variables_get', fields: { VAR: { id: 'pb-who' } } } } } } } } } } },
      },
      { type: 'procedures_callnoreturn', x: 24, y: 190, extraState: { name: 'greet', params: ['who'] }, inputs: { ARG0: say('Ada') }, next: { block: { type: 'procedures_callnoreturn', extraState: { name: 'greet', params: ['who'] }, inputs: { ARG0: say('Alan') } } } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480, hint: 'Open Functions: every definition gets a call block. Rename "greet" and the calls follow.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      zoom: { startScale: stage.preview ? 0.8 : 0.95 },
      toolbox: stage.preview ? undefined : { kind: 'categoryToolbox', contents: [{ kind: 'category', name: 'Functions', categorystyle: 'procedure_category', custom: 'PROCEDURE' }, { kind: 'category', name: 'Text', categorystyle: 'text_category', contents: [{ kind: 'block', type: 'text' }, { kind: 'block', type: 'text_print' }, { kind: 'block', type: 'text_join' }] }] },
    }),
  );
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 250 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const names = ['greet', 'welcome', 'salute'];
  stage.demo(1500, (i) => workspace.getTopBlocks()[0]!.setFieldValue(names[i % 3]!, 'NAME'));
  return stage.dispose;
}
