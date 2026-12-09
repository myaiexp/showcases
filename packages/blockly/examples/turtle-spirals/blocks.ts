// Turtle blocks: their JSON definitions and the JavaScript each one generates
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import { registerFieldColour } from '@blockly/field-colour';

// The colour field is a plugin: register it before any block uses `field_colour`.
registerFieldColour();

// Module level: block types are page-wide, so they are defined once per page.
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'turtle_forward',
    message0: 'move forward %1',
    args0: [{ type: 'input_value', name: 'DISTANCE', check: 'Number' }],
    previousStatement: null,
    nextStatement: null,
    colour: 160,
    tooltip: 'Moves the turtle, drawing a line with its pen.',
  },
  {
    type: 'turtle_turn',
    message0: 'turn %1 by %2 degrees',
    args0: [
      { type: 'field_dropdown', name: 'DIRECTION', options: [['right ↻', 'RIGHT'], ['left ↺', 'LEFT']] },
      { type: 'input_value', name: 'ANGLE', check: 'Number' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: 160,
  },
  {
    type: 'turtle_pen_colour',
    message0: 'pen colour %1',
    args0: [{ type: 'field_colour', name: 'COLOUR', colour: '#ffcc33' }],
    previousStatement: null,
    nextStatement: null,
    colour: 20,
  },
  {
    type: 'turtle_pen_hue',
    message0: 'pen hue %1',
    args0: [{ type: 'input_value', name: 'HUE', check: 'Number' }],
    previousStatement: null,
    nextStatement: null,
    colour: 20,
    tooltip: 'Sets the pen to a colour of the rainbow: 0 red, 120 green, 240 blue.',
  },
  {
    type: 'turtle_pen_width',
    message0: 'pen width %1',
    args0: [{ type: 'field_number', name: 'WIDTH', value: 2, min: 0.5, max: 12, precision: 0.5 }],
    previousStatement: null,
    nextStatement: null,
    colour: 20,
  },
]);

// Block-code generators: each block becomes a call to the turtle API the interpreter provides.
javascriptGenerator.forBlock['turtle_forward'] = (block, generator) =>
  `forward(${generator.valueToCode(block, 'DISTANCE', Order.NONE) || 0});\n`;
javascriptGenerator.forBlock['turtle_turn'] = (block, generator) => {
  const angle = generator.valueToCode(block, 'ANGLE', Order.UNARY_NEGATION) || 0;
  return `turn(${block.getFieldValue('DIRECTION') === 'LEFT' ? '-' : ''}${angle});\n`;
};
javascriptGenerator.forBlock['turtle_pen_colour'] = (block, generator) =>
  `penColour(${generator.quote_(block.getFieldValue('COLOUR'))});\n`;
javascriptGenerator.forBlock['turtle_pen_hue'] = (block, generator) =>
  `penHue(${generator.valueToCode(block, 'HUE', Order.NONE) || 0});\n`;
javascriptGenerator.forBlock['turtle_pen_width'] = (block) => `penWidth(${Number(block.getFieldValue('WIDTH'))});\n`;

/** A category toolbox: the flyout opens only when a category is clicked. */
export const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Turtle',
      colour: '160',
      contents: [
        { kind: 'block', type: 'turtle_forward', inputs: { DISTANCE: { shadow: { type: 'math_number', fields: { NUM: 50 } } } } },
        { kind: 'block', type: 'turtle_turn', inputs: { ANGLE: { shadow: { type: 'math_number', fields: { NUM: 90 } } } } },
      ],
    },
    {
      kind: 'category',
      name: 'Pen',
      colour: '20',
      contents: [
        { kind: 'block', type: 'turtle_pen_colour' },
        { kind: 'block', type: 'turtle_pen_hue', inputs: { HUE: { shadow: { type: 'math_number', fields: { NUM: 200 } } } } },
        { kind: 'block', type: 'turtle_pen_width' },
      ],
    },
    {
      kind: 'category',
      name: 'Loops',
      categorystyle: 'loop_category',
      contents: [
        { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 4 } } } } },
        { kind: 'block', type: 'controls_for' },
      ],
    },
    {
      kind: 'category',
      name: 'Math',
      categorystyle: 'math_category',
      contents: [
        { kind: 'block', type: 'math_number' },
        { kind: 'block', type: 'math_arithmetic' },
      ],
    },
    { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
  ],
};

const num = (n: number, id?: string) => ({ shadow: { type: 'math_number', ...(id ? { id } : {}), fields: { NUM: n } } });
const i = { block: { type: 'variables_get', fields: { VAR: { id: 'i' } } } };
const times = (k: number) => ({ block: { type: 'math_arithmetic', fields: { OP: 'MULTIPLY' }, inputs: { A: i, B: num(k) } } });

/** A square spiral that grows by one step each turn; `angle` is the shadow block the card retunes. */
export const program = {
  variables: [{ name: 'i', id: 'i' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'turtle_pen_width',
        x: 20,
        y: 20,
        fields: { WIDTH: 1.5 },
        next: {
          block: {
            type: 'controls_for',
            fields: { VAR: { id: 'i' } },
            inputs: {
              FROM: num(1),
              TO: num(140),
              BY: num(1),
              DO: {
                block: {
                  type: 'turtle_pen_hue',
                  inputs: { HUE: times(3) },
                  next: {
                    block: {
                      type: 'turtle_forward',
                      inputs: { DISTANCE: times(2) },
                      next: { block: { type: 'turtle_turn', fields: { DIRECTION: 'RIGHT' }, inputs: { ANGLE: num(91, 'angle') } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
};
