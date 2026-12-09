// A dynamic category whose button opens a dialog for creating typed variables
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { TypedVariableModal } from '@blockly/plugin-typed-variable-modal';

const TYPES: [string, string][] = [['PENGUIN', 'Penguin'], ['GIRAFFE', 'Giraffe']];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'Open Animals and press Create Typed Variable.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      zoom: { startScale: 1 },
      toolbox: stage.preview ? undefined : { kind: 'categoryToolbox', contents: [{ kind: 'category', name: 'Animals', colour: '330', custom: 'BPTV_ANIMALS' }] },
    }),
  );
  // The dynamic category: a button that opens the modal, then the built-in dynamic variable blocks.
  workspace.registerToolboxCategoryCallback('BPTV_ANIMALS', (ws) =>
    [{ kind: 'button', text: 'Create Typed Variable', callbackkey: 'bptv_create' }, ...Blockly.VariablesDynamic.flyoutCategoryBlocks(ws)] as unknown as Blockly.utils.toolbox.FlyoutItemInfo[],
  );
  const modal = new TypedVariableModal(workspace, 'bptv_create', TYPES);
  modal.init();
  stage.onDispose(() => modal.dispose());

  const list = stage.code('Variables and their types', stage.preview ? 240 : 300);
  const show = () => (list.textContent = workspace.getVariableMap().getAllVariables().map((v) => `${v.getName()}: ${v.getType()}`).join('\n') || '(no variables yet)');
  workspace.addChangeListener(() => show());
  show();
  const names = ['Pingu', 'Gerald', 'Skipper', 'Melman'];
  stage.demo(1300, (i) => {
    const all = workspace.getVariableMap().getAllVariables();
    if (all.length >= 4) workspace.getVariableMap().deleteVariable(all[0]!);
    else workspace.getVariableMap().createVariable(names[i % 4]! + i, TYPES[i % 2]![0]);
    show();
  });
  return stage.dispose;
}
