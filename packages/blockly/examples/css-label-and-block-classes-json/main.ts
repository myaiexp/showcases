// The classes key and FieldLabel.setClass in a custom block
import * as Blockly from 'blockly';
import { toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'apcss_sensor',
    message0: 'sensor %1 reads %2',
    args0: [
      { type: 'field_input', name: 'NAME', text: 'door' },
      { type: 'field_label', name: 'STATE', text: 'closed', class: 'apStateLabel' },
    ],
    classes: 'apSensorBlock',
    previousStatement: null,
    nextStatement: null,
    colour: 200,
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "The door state label changes class as it flips." });
  const tb = { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'apcss_sensor' }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: tb as Blockly.utils.toolbox.ToolboxInfo }));
  const block = Blockly.serialization.blocks.append({ type: 'apcss_sensor', x: 60, y: 40 }, workspace) as Blockly.BlockSvg;
  const label = block.getField('STATE') as Blockly.FieldLabel;
  stage.demo(1100, (i) => {
    const open = i % 2 === 1;
    label.setValue(open ? 'open' : 'closed');
    label.setClass(open ? 'apStateLabel apOpen' : 'apStateLabel');
  });
  void toolbox;

  return stage.dispose;
}
