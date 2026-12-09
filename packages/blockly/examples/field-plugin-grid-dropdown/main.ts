// Dropdowns whose options are laid out in a grid with custom colours
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-grid-dropdown'; // registers 'field_grid_dropdown'

const WEATHER: [string, string][] = [['☀️', 'sun'], ['⛅', 'part'], ['☁️', 'cloud'], ['🌧️', 'rain'], ['⛈️', 'storm'], ['❄️', 'snow'], ['🌫️', 'fog'], ['💨', 'wind']];

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpgrid_forecast',
    message0: 'tomorrow %1 on the %2 side',
    args0: [
      { type: 'field_grid_dropdown', name: 'WEATHER', options: WEATHER, columns: 4 },
      { type: 'field_grid_dropdown', name: 'SIDE', options: [['north', 'N'], ['east', 'E'], ['south', 'S'], ['west', 'W']], columns: 2, primaryColour: '#263238', borderColour: '#80cbc4' },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 200,
  },
]);
javascriptGenerator.forBlock['fpgrid_forecast'] = (b) => `forecast('${b.getFieldValue('WEATHER')}', '${b.getFieldValue('SIDE')}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Open either menu: the options are in a grid.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpgrid_forecast', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1000, (i) => {
    block.setFieldValue(WEATHER[i % WEATHER.length]![1], 'WEATHER');
    block.setFieldValue('NESW'[i % 4]!, 'SIDE');
  });
  return stage.dispose;
}
