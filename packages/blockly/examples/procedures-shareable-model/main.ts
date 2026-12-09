// A procedure backing model edited from code while its definition block redraws
import * as Blockly from 'blockly';

import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { blocks, ObservableParameterModel, ObservableProcedureModel, unregisterProcedureBlocks } from '@blockly/block-shareable-procedures';

// The plugin's blocks use the legacy type names, so installing them replaces the core
// definitions for the whole page. We install them for this mount only and restore after.
const TYPES = ['procedures_defnoreturn', 'procedures_callnoreturn', 'procedures_defreturn', 'procedures_callreturn'];
const original = Object.fromEntries(TYPES.map((t) => [t, Blockly.Blocks[t]]));
// Counted: a card and the full view can be mounted at once, and the core blocks come back
// only when the last of them has gone.
let users = 0;
function install() {
  if (users++ > 0) return;
  unregisterProcedureBlocks();
  Blockly.common.defineBlocks(blocks);
}
function restore() {
  if (--users === 0) TYPES.forEach((t) => (Blockly.Blocks[t] = original[t]));
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 440, hint: 'The definition block is a view of one model: edit it with the buttons.' });
  install();
  stage.onDispose(restore);

  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  const def = Blockly.serialization.blocks.append({ type: 'procedures_defnoreturn', x: 24, y: 24, fields: { NAME: 'water plants' } }, workspace) as Blockly.BlockSvg & { getProcedureModel(): ObservableProcedureModel };
  const model = def.getProcedureModel();
  const info = stage.code('Model', stage.preview ? 240 : 300);
  const show = () => (info.textContent = `name: ${model.getName()}\nparams: ${model.getParameters().map((p) => p.getName()).join(', ') || '(none)'}\nin procedure map: ${workspace.getProcedureMap().has(model.getId())}\nreturn types: ${JSON.stringify(model.getReturnTypes())}`);
  workspace.addChangeListener(() => show());
  show();

  const addParam = () => model.insertParameter(new ObservableParameterModel(workspace, ['litres', 'room', 'plant'][model.getParameters().length % 3]!), model.getParameters().length);
  const steps = [() => addParam(), () => addParam(), () => model.setName('water the garden'), () => model.deleteParameter(0), () => model.setName('water plants'), () => model.deleteParameter(0)];
  let n = 0;
  const step = () => {
    steps[n++ % steps.length]!();
    show();
  };
  stage.button('Edit the model', { onClick: step });
  stage.demo(1400, step);
  return stage.dispose;
}
