// Smart-home blocks, a theme with start hats, and a generator that emits rule JSON
import * as Blockly from 'blockly';
import DarkTheme from '@blockly/theme-dark';

export const ROOMS = [
  ['kitchen', 'KITCHEN'],
  ['living room', 'LIVING'],
  ['bedroom', 'BEDROOM'],
  ['hall', 'HALL'],
] as [string, string][];

// Module level: block types and theme names are page-wide, so they are defined once per page.
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'smart_home_when_motion',
    message0: 'when someone walks into the %1',
    args0: [{ type: 'field_dropdown', name: 'ROOM', options: ROOMS }],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    colour: 30,
  },
  {
    type: 'smart_home_when_clock',
    message0: 'when the clock reaches %1 : 00',
    args0: [{ type: 'field_number', name: 'HOUR', value: 7, min: 0, max: 23, precision: 1 }],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    colour: 30,
  },
  {
    type: 'smart_home_light',
    message0: 'set %1 light to %2 %%',
    args0: [
      { type: 'field_dropdown', name: 'ROOM', options: ROOMS },
      { type: 'field_number', name: 'LEVEL', value: 100, min: 0, max: 100, precision: 10 },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 50,
  },
  {
    type: 'smart_home_all_off',
    message0: 'switch every light off',
    previousStatement: null,
    nextStatement: null,
    colour: 50,
  },
  {
    type: 'smart_home_heating',
    message0: 'set heating to %1 °C',
    args0: [{ type: 'field_number', name: 'TEMP', value: 21, min: 12, max: 26, precision: 0.5 }],
    previousStatement: null,
    nextStatement: null,
    colour: 0,
  },
  {
    type: 'smart_home_if_night',
    message0: 'if it is night %1 %2',
    args0: [{ type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }],
    previousStatement: null,
    nextStatement: null,
    colour: 210,
    tooltip: 'Night is 20:00 to 06:00.',
  },
]);

/** startHats puts a hat on every block with no previous or output connection: the triggers. */
export const theme = Blockly.Theme.defineTheme('smart_home_hats', {
  name: 'smart_home_hats',
  base: DarkTheme,
  startHats: true,
});

// A custom language generator. Its "code" is JSON: each trigger becomes a rule object whose
// actions are the JSON of the blocks inside it.
export const rulesGenerator = new Blockly.CodeGenerator('SmartHomeRules');
const json = (v: unknown) => JSON.stringify(v);

// scrub_ runs on every block: joining a block to the blocks after it with commas makes a stack
// into the items of a JSON array (the custom generator codelab's "Generating a stack").
rulesGenerator.scrub_ = (block, code, thisOnly) => {
  const next = block.nextConnection?.targetBlock();
  return next && !thisOnly ? `${code},\n${rulesGenerator.blockToCode(next)}` : code;
};
const actions = (block: Blockly.Block) => `[\n${rulesGenerator.statementToCode(block, 'DO')}\n]`;

rulesGenerator.forBlock['smart_home_when_motion'] = (block) =>
  `{"id": ${json(block.id)}, "when": "motion", "room": ${json(block.getFieldValue('ROOM'))}, "do": ${actions(block)}}`;
rulesGenerator.forBlock['smart_home_when_clock'] = (block) =>
  `{"id": ${json(block.id)}, "when": "clock", "hour": ${Number(block.getFieldValue('HOUR'))}, "do": ${actions(block)}}`;
rulesGenerator.forBlock['smart_home_light'] = (block) =>
  `{"light": ${json(block.getFieldValue('ROOM'))}, "level": ${Number(block.getFieldValue('LEVEL'))}}`;
rulesGenerator.forBlock['smart_home_all_off'] = () => '{"allOff": true}';
rulesGenerator.forBlock['smart_home_heating'] = (block) => `{"heating": ${Number(block.getFieldValue('TEMP'))}}`;
rulesGenerator.forBlock['smart_home_if_night'] = (block) => `{"ifNight": ${actions(block)}}`;

export const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'label', text: 'Triggers' },
    { kind: 'block', type: 'smart_home_when_motion' },
    { kind: 'block', type: 'smart_home_when_clock' },
    { kind: 'label', text: 'Actions' },
    { kind: 'block', type: 'smart_home_light' },
    { kind: 'block', type: 'smart_home_all_off' },
    { kind: 'block', type: 'smart_home_heating' },
    { kind: 'block', type: 'smart_home_if_night' },
  ],
};
