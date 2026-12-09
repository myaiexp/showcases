// Modify a registered template, then put it back
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click a block: no Delete, and Duplicate is renamed." });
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
  const tour = () => stage.demo(1400, (i) => { const b = blocks()[i % blocks().length]!; Blockly.common.setSelected(b); show(b); });
  const dup = registry.getItem('blockDuplicate');
  const del = registry.getItem('blockDelete');
  const [dupText, dupPre, delPre] = [dup?.displayText, dup?.preconditionFn, del?.preconditionFn];
  const mine = (scope: Blockly.ContextMenuRegistry.Scope) => scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace;
  if (dup) {
    dup.displayText = (scope) => (mine(scope) ? 'Clone block' : typeof dupText === 'function' ? dupText(scope) : (dupText ?? ''));
  }
  if (del && delPre) del.preconditionFn = (scope, e) => (mine(scope) ? 'hidden' : delPre(scope, e));
  stage.onDispose(() => {
    if (dup && dupText !== undefined) dup.displayText = dupText;
    if (dup && dupPre) dup.preconditionFn = dupPre;
    if (del && delPre) del.preconditionFn = delPre;
  });
  show();
  tour();

  return stage.dispose;
}
