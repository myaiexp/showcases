// Hue, hex and colour name all work in setColour
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Compare the three colour formats." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  const kinds: [string, string | number][] = [['hue 30', 30], ['#1e9be9', '#1e9be9'], ['teal', 'teal']];
  kinds.forEach(([label, colour], i) => {
    const block = Blockly.serialization.blocks.append(
      { type: 'text_print', x: 40, y: 40 + i * 90, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: label } } } } }, workspace);
    block.setColour(colour);
  });
  stage.say('setColour(30)  setColour("#1e9be9")  setColour("teal")');
  stage.demo(1400, (i) => workspace.getTopBlocks(true).forEach((b, k) => b.setColour(k === i % 3 ? 'maroon' : kinds[k]![1])));

  return stage.dispose;
}
