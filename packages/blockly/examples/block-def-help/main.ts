// A tooltip function that follows the block's dropdown, and a helpUrl
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const DESCRIPTIONS: Record<string, string> = {
  ECO: 'Eco: heats to 40 C, uses about half the energy, takes 3 hours.',
  NORMAL: 'Normal: heats to 60 C, the everyday cycle, takes 90 minutes.',
  HOT: 'Hot: heats to 90 C for towels and bedding, takes 2 hours.',
};

Blockly.Blocks['bdhelp_wash'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('start washing machine on')
      .appendField(new Blockly.FieldDropdown([['eco', 'ECO'], ['normal', 'NORMAL'], ['hot', 'HOT']]), 'CYCLE')
      .appendField('cycle');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(190);
    // A function tooltip is called each time the tooltip opens, so it is always current.
    this.setTooltip(() => DESCRIPTIONS[this.getFieldValue('CYCLE')] ?? '');
    // The help URL becomes the Help item in the block's context menu.
    this.setHelpUrl('https://example.com/manuals/washing-machine');
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover the block for its tooltip, or right-click it and choose Help.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'bdhelp_wash', x: 24, y: 24, fields: { CYCLE: 'ECO' } }, workspace);
  const tip = stage.code('Tooltip text', stage.preview ? 240 : 300);
  const url = stage.code('Help URL', stage.preview ? 240 : 300);
  const show = () => {
    tip.textContent = String(Blockly.Tooltip.getTooltipOfObject(block));
    url.textContent = typeof block.helpUrl === 'function' ? block.helpUrl() : String(block.helpUrl);
  };
  workspace.addChangeListener(show);
  show();
  stage.demo(1600, (i) => block.setFieldValue(['ECO', 'NORMAL', 'HOT'][i % 3]!, 'CYCLE'));
  return stage.dispose;
}
