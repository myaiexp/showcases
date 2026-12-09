// The blocks every renderer example draws: a loop, an if and a comparison
const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
export const sample = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'controls_repeat_ext',
        x: 20,
        y: 20,
        inputs: {
          TIMES: num(3),
          DO: { block: { type: 'controls_if', inputs: { IF0: { block: { type: 'logic_compare', fields: { OP: 'GT' }, inputs: { A: num(7), B: num(5) } } }, DO0: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'hot' } } } } } } } } },
        },
      },
    ],
  },
};
