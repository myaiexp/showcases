// getAriaLabel at three verbosity levels
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select blocks and read the labels." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const box = stage.code('Screen reader labels', 300);
  const V = Blockly.utils.aria.Verbosity;
  const show = (b: Blockly.BlockSvg) => {
    box.textContent = [['TERSE', V.TERSE], ['STANDARD', V.STANDARD], ['LOQUACIOUS', V.LOQUACIOUS]].map(([n, v]) => `${n}:\n  ${b.getAriaLabel(v as Blockly.utils.aria.Verbosity)}`).join('\n');
  };
  workspace.addChangeListener((e) => { if (e.type === Blockly.Events.SELECTED) { const s = workspace.getBlockById((e as Blockly.Events.Selected).newElementId ?? ''); if (s) show(s); } });
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.demo(1500, (i) => { const b = blocks()[i % blocks().length]!; Blockly.common.setSelected(b); show(b); });

  return stage.dispose;
}
