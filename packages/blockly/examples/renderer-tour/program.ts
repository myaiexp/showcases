// Renderer Tour's program: a countdown with every connection shape

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const text = (t: string) => ({ shadow: { type: 'text', fields: { TEXT: t } } });
const i = { block: { type: 'variables_get', fields: { VAR: { id: 'i' } } } };

/**
 * A function definition (a hat with a statement input), a counting loop, an if with a boolean
 * input, number and text values, and a call: statement, value and boolean connections.
 */
export const program = {
  variables: [{ name: 'i', id: 'i' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'procedures_defnoreturn',
        x: 20,
        y: 20,
        fields: { NAME: 'countdown' },
        inputs: {
          STACK: {
            block: {
              type: 'controls_for',
              fields: { VAR: { id: 'i' } },
              inputs: {
                FROM: num(5),
                TO: num(1),
                BY: num(1),
                DO: {
                  block: {
                    type: 'controls_if',
                    extraState: { hasElse: true },
                    inputs: {
                      IF0: { block: { type: 'logic_compare', fields: { OP: 'EQ' }, inputs: { A: i, B: num(1) } } },
                      DO0: { block: { type: 'text_print', inputs: { TEXT: text('Ignition!') } } },
                      ELSE: {
                        block: {
                          type: 'text_print',
                          inputs: { TEXT: { block: { type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: text('T minus '), ADD1: i } } } },
                        },
                      },
                    },
                  },
                },
              },
              next: { block: { type: 'text_print', inputs: { TEXT: text('Lift off! 🚀') } } },
            },
          },
        },
      },
      { type: 'procedures_callnoreturn', x: 20, y: 330, extraState: { name: 'countdown' } },
    ],
  },
};
