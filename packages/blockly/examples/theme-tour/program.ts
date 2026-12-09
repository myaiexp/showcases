// Theme Tour's toolbox (one category per block style) and a class-average program

/** Each category names a category style, so a theme recolours it with the blocks. */
export const toolbox = {
  kind: 'categoryToolbox',
  contents: [
    { kind: 'category', name: 'Logic', categorystyle: 'logic_category', contents: [{ kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_compare' }] },
    { kind: 'category', name: 'Loops', categorystyle: 'loop_category', contents: [{ kind: 'block', type: 'controls_forEach' }] },
    { kind: 'category', name: 'Math', categorystyle: 'math_category', contents: [{ kind: 'block', type: 'math_number' }, { kind: 'block', type: 'math_arithmetic' }] },
    { kind: 'category', name: 'Text', categorystyle: 'text_category', contents: [{ kind: 'block', type: 'text' }, { kind: 'block', type: 'text_join' }, { kind: 'block', type: 'text_print' }] },
    { kind: 'category', name: 'Lists', categorystyle: 'list_category', contents: [{ kind: 'block', type: 'lists_create_with' }, { kind: 'block', type: 'lists_length' }] },
    { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
  ],
};

const n = (v: number) => ({ block: { type: 'math_number', fields: { NUM: v } } });
const get = (id: string) => ({ block: { type: 'variables_get', fields: { VAR: { id } } } });
const text = (t: string) => ({ block: { type: 'text', fields: { TEXT: t } } });

/** Averages four scores and prints a verdict: variables, lists, loops, maths, logic and text. */
export const program = {
  variables: [
    { name: 'scores', id: 'scores' },
    { name: 'total', id: 'total' },
    { name: 'score', id: 'score' },
    { name: 'average', id: 'average' },
  ],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'variables_set',
        x: 20,
        y: 20,
        fields: { VAR: { id: 'scores' } },
        inputs: {
          VALUE: { block: { type: 'lists_create_with', extraState: { itemCount: 4 }, inputs: { ADD0: n(72), ADD1: n(95), ADD2: n(58), ADD3: n(88) } } },
        },
        next: {
          block: {
            type: 'variables_set',
            fields: { VAR: { id: 'total' } },
            inputs: { VALUE: n(0) },
            next: {
              block: {
                type: 'controls_forEach',
                fields: { VAR: { id: 'score' } },
                inputs: {
                  LIST: get('scores'),
                  DO: { block: { type: 'math_change', fields: { VAR: { id: 'total' } }, inputs: { DELTA: get('score') } } },
                },
                next: {
                  block: {
                    type: 'variables_set',
                    fields: { VAR: { id: 'average' } },
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'math_arithmetic',
                          fields: { OP: 'DIVIDE' },
                          inputs: { A: get('total'), B: { block: { type: 'lists_length', inputs: { VALUE: get('scores') } } } },
                        },
                      },
                    },
                    next: {
                      block: {
                        type: 'controls_if',
                        extraState: { hasElse: true },
                        inputs: {
                          IF0: { block: { type: 'logic_compare', fields: { OP: 'GTE' }, inputs: { A: get('average'), B: n(75) } } },
                          DO0: {
                            block: {
                              type: 'text_print',
                              inputs: { TEXT: { block: { type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: text('Class average '), ADD1: get('average') } } } },
                            },
                          },
                          ELSE: { block: { type: 'text_print', inputs: { TEXT: text('Keep practising') } } },
                        },
                      },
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
