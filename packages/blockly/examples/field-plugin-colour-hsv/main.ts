// A colour field edited with hue, saturation and value sliders
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-colour-hsv-sliders'; // registers 'field_colour_hsv_sliders'

Blockly.defineBlocksWithJsonArray([
  { type: 'fphsv_lamp', message0: 'set lamp colour to %1', args0: [{ type: 'field_colour_hsv_sliders', name: 'COLOUR', colour: '#ff8800' }], previousStatement: null, nextStatement: null, colour: 45 },
]);
javascriptGenerator.forBlock['fphsv_lamp'] = (b, g) => `lamp.colour = ${g.quote_(b.getFieldValue('COLOUR'))};\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the swatch and drag the hue, saturation and value sliders.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fphsv_lamp', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(500, (i) => block.setFieldValue(hex((i * 24) % 360), 'COLOUR'));
  return stage.dispose;
}

/** A fully saturated colour at the given hue, as #rrggbb. */
function hex(h: number): string {
  const f = (n: number) => Math.round(255 * (1 - Math.max(0, Math.min(1, Math.abs(((h / 60 + n) % 6) - 3) - 1))));
  return `#${[f(5), f(3), f(1)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
