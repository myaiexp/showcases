// The glossary's toolbox, and a program with a shadow, a mutator and a comment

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
      contents: [{ kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } }],
    },
    { kind: 'category', name: 'Math', categorystyle: 'math_category', contents: [{ kind: 'block', type: 'math_number' }, { kind: 'block', type: 'math_round' }] },
    { kind: 'category', name: 'Text', categorystyle: 'text_category', contents: [{ kind: 'block', type: 'text' }, { kind: 'block', type: 'text_print' }] },
  ],
};

export const program = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'controls_if',
        id: 'if',
        x: 40,
        y: 40,
        // A block comment: saved with the block as an icon state.
        icons: { comment: { text: 'Only when 3 < 5', pinned: false, height: 80, width: 160 } },
        inputs: {
          IF0: {
            block: {
              type: 'logic_compare',
              id: 'compare',
              fields: { OP: 'LT' },
              inputs: { A: { block: { type: 'math_number', fields: { NUM: 3 } } }, B: { block: { type: 'math_number', fields: { NUM: 5 } } } },
            },
          },
          DO0: {
            block: {
              type: 'controls_repeat_ext',
              id: 'repeat',
              // A shadow block: the default value, replaced if another block is dropped on it.
              inputs: {
                TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
                DO: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'hi' } } } } } },
              },
            },
          },
        },
      },
    ],
  },
};
