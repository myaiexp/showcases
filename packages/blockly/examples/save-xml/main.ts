// The legacy XML format: workspaceToDom and domToWorkspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Save, Clear, then Load." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const box = stage.code('XML', 340);
  let xml = '';
  const save = () => { xml = Blockly.Xml.domToPrettyText(Blockly.Xml.workspaceToDom(workspace)); box.textContent = xml; };
  save();
  stage.button('Save', { onClick: save });
  stage.button('Clear', { onClick: () => workspace.clear() });
  stage.button('Load', { onClick: () => Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), workspace) });
  stage.demo(1800, (i) => { if (i % 2 === 0) workspace.clear(); else Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), workspace); });

  return stage.dispose;
}
