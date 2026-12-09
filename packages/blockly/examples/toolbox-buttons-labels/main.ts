// label and button items, with a callback registered by key
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press \"Add a fan block\" in the flyout." });
  const toolbox: Record<string, unknown> = {
    kind: 'flyoutToolbox',
    contents: [
      { kind: 'label', text: 'Conditions', 'web-class': 'tbLabel' },
      { kind: 'block', type: 'logic_compare' },
      { kind: 'label', text: 'Output' },
      { kind: 'block', type: 'text_print' },
      { kind: 'button', text: 'Add a fan block', callbackKey: 'addFan' },
    ],
  };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  let n = 0;
  const addFan = () => {
    Blockly.serialization.blocks.append({ type: 'text_print', x: 300, y: 20 + (n++ % 6) * 40, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Fan on' } } } } }, workspace);
  };
  workspace.registerButtonCallback('addFan', addFan);
  stage.demo(1500, addFan);

  return stage.dispose;
}
