// Blockly.svgResize after the container changes size
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Change the width: the workspace is redrawn to fit." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: flyout, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fit = (percent: number) => {
    stage.root.style.flex = 'none';
    stage.root.style.width = `${percent}%`;
    Blockly.svgResize(workspace);
    stage.say(`${percent}% wide`);
  };
  stage.slider('Width', { min: 40, max: 100, step: 5, value: 100, format: (v) => `${v}%`, onInput: fit });
  stage.demo(700, (i) => fit(100 - Math.abs(((i * 10) % 120) - 60)));
  stage.onDispose(() => stage.root.style.removeProperty('width'));

  return stage.dispose;
}
