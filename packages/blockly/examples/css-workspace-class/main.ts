// WorkspaceSvg.addClass restyles from the injection div
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the blueprint class." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (on: boolean) => (on ? workspace.addClass('apBlueprint') : workspace.removeClass('apBlueprint'));
  set(true);
  stage.toggle('Blueprint', { checked: true, onChange: set });
  stage.demo(1800, (i) => set(i % 2 === 0));

  return stage.dispose;
}
