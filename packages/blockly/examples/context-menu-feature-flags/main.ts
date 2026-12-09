// collapse, comments and disable toggle block menu items
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Choose which items the block menu offers; the panel lists the menu for the first block." });
  const list = stage.code('Block menu items', 260);
  const flags = { collapse: true, comments: false, disable: true };
  let workspace = build();
  function build() {
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, ...flags }));
    Blockly.serialization.workspaces.load(program, ws);
    return ws;
  }
  function show() {
    const block = workspace.getTopBlocks(true)[0]!;
    const scope = { focusedNode: block, block } as Blockly.ContextMenuRegistry.Scope;
    const items = Blockly.ContextMenuRegistry.registry.getContextMenuOptions(scope, new Event('contextmenu'));
    list.textContent = items.map((i) => ('separator' in i && i.separator ? '---' : typeof i.text === 'string' ? i.text : '')).join('\n');
  }
  show();
  const toggle = (key: keyof typeof flags) => (on: boolean) => {
    flags[key] = on;
    stage.drop(workspace);
    workspace = build();
    show();
  };
  stage.toggle('collapse', { checked: flags.collapse, onChange: toggle('collapse') });
  stage.toggle('comments', { checked: flags.comments, onChange: toggle('comments') });
  stage.toggle('disable', { checked: flags.disable, onChange: toggle('disable') });
  stage.demo(2200, (i) => {
    flags.collapse = i % 2 === 0;
    flags.comments = i % 3 !== 0;
    stage.drop(workspace);
    workspace = build();
    show();
  });

  return stage.dispose;
}
