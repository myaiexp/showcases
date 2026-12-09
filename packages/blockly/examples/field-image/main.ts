// An image field with a click handler that cycles through weather icons
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NS = 'http://www.w3.org/2000/svg';
const icon = (shape: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="${NS}" width="30" height="30"><rect width="30" height="30" rx="6" fill="${bg}"/>${shape}</svg>`)}`;
const SUN = icon('<circle cx="15" cy="15" r="8" fill="#ffd23f"/>', '#4aa3df');
const CLOUD = icon('<ellipse cx="15" cy="17" rx="11" ry="7" fill="#eee"/>', '#78909c');
const RAIN = icon('<ellipse cx="15" cy="12" rx="11" ry="6" fill="#ccc"/><path d="M9 20l-2 6M16 20l-2 6M23 20l-2 6" stroke="#9cf" stroke-width="2"/>', '#37474f');
const WEATHER: [string, string][] = [[SUN, 'sunny'], [CLOUD, 'cloudy'], [RAIN, 'rainy']];

Blockly.Blocks['fdimgf_forecast'] = {
  init: function (this: Blockly.Block) {
    let i = 0;
    // opt_onClick: called when the image is clicked. It runs setValue to swap the src.
    const image = new Blockly.FieldImage(SUN, 30, 30, 'sunny', () => {
      i = (i + 1) % WEATHER.length;
      image.setValue(WEATHER[i]![0]);
      image.setTooltip(WEATHER[i]![1]);
    });
    this.appendDummyInput().appendField('forecast').appendField(image, 'ICON');
    this.setOutput(true, 'String');
    this.setColour(200);
  },
};
javascriptGenerator.forBlock['fdimgf_forecast'] = (block) => {
  const src = block.getFieldValue('ICON');
  return [`'${(WEATHER.find((w) => w[0] === src) ?? WEATHER[0]!)[1]}'`, Order.ATOMIC];
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the image to change it.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdimgf_forecast', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = `${javascriptGenerator.blockToCode(block)[0]}\n// alt text: ${block.getField('ICON')!.getText()}`);
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => block.setFieldValue(WEATHER[i % 3]![0], 'ICON'));
  return stage.dispose;
}
