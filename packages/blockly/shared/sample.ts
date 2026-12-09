// Sample content for the configure examples: a thermostat program and toolboxes
import type * as Blockly from 'blockly';

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const say = (text: string) => ({ shadow: { type: 'text', fields: { TEXT: text } } });
export const print = (text: string) => ({ type: 'text_print', inputs: { TEXT: say(text) } });

/** `temperature > limit` as blocks. */
const hot = (limit: number) => ({
  block: {
    type: 'logic_compare',
    fields: { OP: 'GT' },
    inputs: { A: { block: { type: 'variables_get', fields: { VAR: { id: 'temp' } } } }, B: num(limit) },
  },
});

/** A saved workspace: set a temperature, then switch the fan on or off. */
export const program = {
  variables: [{ name: 'temperature', id: 'temp' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'variables_set',
        x: 30,
        y: 30,
        fields: { VAR: { id: 'temp' } },
        inputs: { VALUE: num(26) },
        next: {
          block: {
            type: 'controls_if',
            extraState: { hasElse: true },
            inputs: { IF0: hot(24), DO0: { block: print('Fan on') }, ELSE: { block: print('Fan off') } },
          },
        },
      },
      {
        type: 'controls_repeat_ext',
        x: 30,
        y: 240,
        inputs: { TIMES: num(3), DO: { block: print('Checking sensor') } },
      },
    ],
  },
};

/** A category toolbox over the stock blocks. */
export const toolbox: Blockly.utils.toolbox.ToolboxInfo = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Logic',
      categorystyle: 'logic_category',
      contents: [
        { kind: 'block', type: 'controls_if' },
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'logic_operation' },
        { kind: 'block', type: 'logic_boolean' },
      ],
    },
    {
      kind: 'category',
      name: 'Loops',
      categorystyle: 'loop_category',
      contents: [
        { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: num(5) } },
        { kind: 'block', type: 'controls_whileUntil' },
        { kind: 'block', type: 'controls_for' },
      ],
    },
    {
      kind: 'category',
      name: 'Math',
      categorystyle: 'math_category',
      contents: [
        { kind: 'block', type: 'math_number', fields: { NUM: 21 } },
        { kind: 'block', type: 'math_arithmetic' },
        { kind: 'block', type: 'math_random_int' },
      ],
    },
    {
      kind: 'category',
      name: 'Text',
      categorystyle: 'text_category',
      contents: [
        { kind: 'block', type: 'text' },
        { kind: 'block', type: 'text_join' },
        { kind: 'block', type: 'text_print', inputs: { TEXT: say('hello') } },
      ],
    },
    { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
    { kind: 'category', name: 'Functions', categorystyle: 'procedure_category', custom: 'PROCEDURE' },
  ],
};

/** The same idea without categories: one flyout that is always open. */
export const flyout: Blockly.utils.toolbox.ToolboxInfo = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'controls_if' },
    { kind: 'block', type: 'logic_compare' },
    { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: num(5) } },
    { kind: 'block', type: 'math_number', fields: { NUM: 21 } },
    { kind: 'block', type: 'text_print', inputs: { TEXT: say('hello') } },
  ],
};
