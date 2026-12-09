// Code Studio's category toolbox and its FizzBuzz program, as JSON

/** A category toolbox in JSON. The last two categories are filled by Blockly itself. */
export const toolbox = {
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
        { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } },
        { kind: 'block', type: 'controls_for' },
        { kind: 'block', type: 'controls_whileUntil' },
      ],
    },
    {
      kind: 'category',
      name: 'Math',
      categorystyle: 'math_category',
      contents: [
        { kind: 'block', type: 'math_number', fields: { NUM: 3 } },
        { kind: 'block', type: 'math_arithmetic' },
        { kind: 'block', type: 'math_modulo' },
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
        { kind: 'block', type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'hello' } } } } },
      ],
    },
    { kind: 'sep' },
    // Dynamic categories: Blockly fills these with the workspace's variables and functions.
    { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
    { kind: 'category', name: 'Functions', categorystyle: 'procedure_category', custom: 'PROCEDURE' },
  ],
};

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const say = (text: string) => ({
  type: 'text_print',
  inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: text } } } },
});
/** `i % d == 0` as blocks. */
const divisible = (d: number) => ({
  block: {
    type: 'logic_compare',
    fields: { OP: 'EQ' },
    inputs: {
      A: { block: { type: 'math_modulo', inputs: { DIVIDEND: { block: { type: 'variables_get', fields: { VAR: { id: 'i' } } } }, DIVISOR: num(d) } } },
      B: num(0),
    },
  },
});

/** FizzBuzz from 1 to 15, saved with Blockly.serialization.workspaces.save. */
export const program = {
  variables: [{ name: 'i', id: 'i' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'controls_for',
        x: 20,
        y: 20,
        fields: { VAR: { id: 'i' } },
        inputs: {
          FROM: num(1),
          TO: num(15),
          BY: num(1),
          DO: {
            block: {
              type: 'controls_if',
              // The if block's mutator state: two else-ifs and an else.
              extraState: { elseIfCount: 2, hasElse: true },
              inputs: {
                IF0: divisible(15),
                DO0: { block: say('FizzBuzz') },
                IF1: divisible(3),
                DO1: { block: say('Fizz') },
                IF2: divisible(5),
                DO2: { block: say('Buzz') },
                ELSE: {
                  block: {
                    type: 'text_print',
                    inputs: { TEXT: { block: { type: 'variables_get', fields: { VAR: { id: 'i' } } } } },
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
