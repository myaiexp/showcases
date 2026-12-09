// Events from one workspace replayed into another
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Change blocks in the left workspace." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const side = stage.aside(stage.preview ? 300 : 420);
  side.style.padding = '0';
  const holder = document.createElement('div');
  holder.style.cssText = 'width:100%;height:100%';
  side.append(holder);
  const mirror = stage.own(Blockly.inject(holder, { ...stage.options, readOnly: true, zoom: { startScale: 0.9 } }));
  Blockly.serialization.workspaces.load(program, mirror);
  workspace.addChangeListener((e) => {
    if (e.isUiEvent || e.type === Blockly.Events.FINISHED_LOADING) return;
    const copy = Blockly.Events.fromJson(e.toJson(), mirror);
    copy.run(true);
  });
  stage.demo(1300, (i) => workspace.getBlocksByType('math_number', false)[0]?.setFieldValue(String(20 + (i % 9)), 'NUM'));

  return stage.dispose;
}
