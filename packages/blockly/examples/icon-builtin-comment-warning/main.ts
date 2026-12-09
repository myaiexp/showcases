// The built-in comment and warning icons driven from a block field
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'icbw_heater',
    message0: 'set heater to %1 °C',
    args0: [{ type: 'field_number', name: 'TEMP', value: 21, min: 0, max: 40 }],
    previousStatement: null,
    nextStatement: null,
    colour: 10,
  },
]);
javascriptGenerator.forBlock['icbw_heater'] = (b) => `heater.set(${b.getFieldValue('TEMP')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Set the temperature above 28 for a warning; the comment icon is always there.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'icbw_heater', x: 60, y: 110 }, workspace);
  const info = stage.code('Icons on the block', stage.preview ? 220 : 300);

  const refresh = () => {
    const t = Number(block.getFieldValue('TEMP'));
    // A warning icon exists while the text is non-null; null removes it.
    block.setWarningText(t > 28 ? `${t} °C is hotter than the 28 °C safety limit.` : null);
    block.setCommentText(`Last set to ${t} °C by the hallway thermostat.`);
    info.textContent = [...block.getIcons()].map((i) => i.getType().toString()).join('\n') + `\ncomment: ${block.getCommentText()}`;
  };
  workspace.addChangeListener((e) => e.type === Blockly.Events.BLOCK_CHANGE && refresh());
  refresh();
  const warnings = [
    () => block.setFieldValue('32', 'TEMP'),
    () => (block.getIcon(Blockly.icons.IconType.WARNING) as Blockly.icons.WarningIcon | undefined)?.setBubbleVisible(true),
    () => block.getIcon(Blockly.icons.IconType.COMMENT)?.setBubbleVisible(true),
    () => block.setFieldValue('22', 'TEMP'),
  ];
  stage.demo(1700, (i) => warnings[i % warnings.length]!());
  return stage.dispose;
}
