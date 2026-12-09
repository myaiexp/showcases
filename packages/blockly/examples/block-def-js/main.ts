// A block defined in JavaScript, with init() building fields and connections
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ROOMS: [string, string][] = [['living room', 'LIVING'], ['kitchen', 'KITCHEN'], ['bedroom', 'BEDROOM']];

// Blockly.Blocks[type] holds an object whose init() runs on every new block of that type.
Blockly.Blocks['bdjs_set_thermostat'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('set')
      .appendField(new Blockly.FieldDropdown(ROOMS), 'ROOM')
      .appendField('to')
      .appendField(new Blockly.FieldNumber(21, 10, 30, 0.5), 'TEMP')
      .appendField('°C');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    // A tooltip may be a function, so it can describe the block's current values.
    this.setTooltip(() => `Hold the ${this.getField('ROOM')?.getText()} at ${this.getFieldValue('TEMP')} degrees.`);
  },
};

javascriptGenerator.forBlock['bdjs_set_thermostat'] = (block) =>
  `thermostat.${block.getFieldValue('ROOM').toLowerCase()} = ${block.getFieldValue('TEMP')};\n`;

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdjs_set_thermostat',
        x: 24,
        y: 24,
        fields: { ROOM: 'LIVING', TEMP: 21.5 },
        next: { block: { type: 'bdjs_set_thermostat', fields: { ROOM: 'BEDROOM', TEMP: 18 } } },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a block for its tooltip, then change a room or temperature.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox: stage.preview ? undefined : { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'bdjs_set_thermostat' }] },
    }),
  );
  Blockly.serialization.workspaces.load(state, workspace);

  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => {
    if (!e.isUiEvent) update();
  });
  update();

  stage.demo(1200, (i) => {
    const blocks = workspace.getTopBlocks(true)[0]?.getDescendants(true) ?? [];
    const b = blocks[i % blocks.length];
    b?.setFieldValue(String(17 + ((i * 3) % 9)), 'TEMP');
    if (i % 3 === 2) b?.setFieldValue(ROOMS[i % ROOMS.length]![1], 'ROOM');
  });
  return stage.dispose;
}
