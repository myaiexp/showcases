// VariableSerializer saves and loads one system by itself
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Create a variable, then Copy variables." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const json = stage.code('Variables JSON', 260);
  const side = stage.aside(260);
  const holder = document.createElement('div');
  holder.style.cssText = 'width:100%;height:160px';
  side.prepend(holder);
  const other = stage.own(Blockly.inject(holder, { ...stage.options, toolbox: { kind: 'categoryToolbox', contents: [{ kind: 'category', name: 'Variables', custom: 'VARIABLE' }] } }));
  const serializer = new Blockly.serialization.variables.VariableSerializer();
  const copy = () => {
    const state = serializer.save(workspace);
    json.textContent = JSON.stringify(state, null, 1);
    if (state) serializer.load(state, other);
  };
  stage.button('Copy variables', { onClick: copy });
  let n = 0;
  stage.demo(1600, () => { workspace.getVariableMap().createVariable('sensor' + ++n); copy(); });

  return stage.dispose;
}
