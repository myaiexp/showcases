// updateFlyoutContents refills a single category
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press the button and open Rooms." });
  const rooms = ['Kitchen', 'Bedroom', 'Garage', 'Office'];
  const toolbox: Record<string, unknown> = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Rooms', toolboxitemid: 'rooms', colour: '200', contents: [] },
    { kind: 'category', name: 'Logic', categorystyle: 'logic_category', contents: [{ kind: 'block', type: 'controls_if' }] }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fill = (n: number) => {
    const cat = (workspace.getToolbox() as Blockly.Toolbox).getToolboxItemById('rooms') as Blockly.ToolboxCategory;
    cat.updateFlyoutContents(rooms.slice(0, n).map((r) => ({ kind: 'block', type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: `Lights off in the ${r}` } } } } })));
    workspace.getToolbox()!.setSelectedItem(cat);
    stage.say(`Rooms now holds ${n} block(s)`);
  };
  let n = 1;
  fill(n);
  stage.button('Add a room', { onClick: () => fill((n = (n % rooms.length) + 1)) });
  stage.demo(1700, () => fill((n = (n % rooms.length) + 1)));

  return stage.dispose;
}
