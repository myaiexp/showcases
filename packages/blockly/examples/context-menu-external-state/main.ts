// preconditionFn reads state outside Blockly
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Flip the switch and reopen the menu." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, comments: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const panel = stage.code('Menu for the selected block', 250);
  const registry = Blockly.ContextMenuRegistry.registry;
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  const show = (node: Blockly.BlockSvg | Blockly.WorkspaceSvg = blocks()[0]!) => {
    panel.textContent = menuText(node);
  };
  workspace.addChangeListener((e) => {
    if (e.type === Blockly.Events.SELECTED) { const s = workspace.getBlockById((e as Blockly.Events.Selected).newElementId ?? ''); if (s) show(s); }
  });
  // Cards cannot right-click, so they walk the blocks and print the menu each would offer.
  const uid = Math.random().toString(36).slice(2, 7);
  let testsPass = false;
  const id = `apdeploy_${uid}`;
  registry.register({
    id,
    weight: 100,
    displayText: 'Deploy program',
    preconditionFn: (scope) => (scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace ? (testsPass ? 'enabled' : 'disabled') : 'hidden'),
    callback: () => stage.log('deployed'),
  });
  stage.onDispose(() => registry.unregister(id));
  stage.toggle('Tests passing', { checked: false, onChange: (v) => { testsPass = v; show(); } });
  show();
  stage.demo(1500, (i) => { testsPass = i % 2 === 1; show(); });

  return stage.dispose;
}
