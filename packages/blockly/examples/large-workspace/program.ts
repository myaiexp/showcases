// A sprawling game script: sixteen functions laid out on a 4×4 grid, built as JSON

const VARS = ['score', 'lives', 'level', 'coins', 'speed'];
export const SEARCH_TERMS = ['score', 'lives', 'coins', 'level', 'speed', 'print'];

/** [function name, variable it changes, by how much, message it prints] */
const FUNCTIONS: [string, string, number, string][] = [
  ['collect coin', 'coins', 1, 'ding!'],
  ['hit enemy', 'lives', -1, 'ouch'],
  ['finish level', 'level', 1, 'level up'],
  ['eat mushroom', 'speed', 2, 'zoom'],
  ['open chest', 'coins', 10, 'treasure!'],
  ['fall in pit', 'lives', -1, 'aaah'],
  ['defeat boss', 'score', 500, 'victory'],
  ['find secret', 'score', 100, 'a secret room'],
  ['buy upgrade', 'coins', -25, 'upgraded'],
  ['rest at camp', 'lives', 1, 'rested'],
  ['stomp goomba', 'score', 50, 'stomp'],
  ['slip on ice', 'speed', -1, 'whoa'],
  ['ring bell', 'score', 10, 'ding dong'],
  ['enter warp', 'level', 2, 'warp!'],
  ['wake dragon', 'lives', -2, 'run!'],
  ['save game', 'score', 0, 'saved'],
];

const get = (v: string) => ({ block: { type: 'variables_get', fields: { VAR: { id: v } } } });
const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });

function body(variable: string, delta: number, message: string) {
  return {
    block: {
      type: 'math_change',
      fields: { VAR: { id: variable } },
      inputs: { DELTA: num(delta) },
      next: {
        block: {
          type: 'controls_if',
          inputs: {
            IF0: { block: { type: 'logic_compare', fields: { OP: 'LT' }, inputs: { A: get(variable), B: num(0) } } },
            DO0: { block: { type: 'variables_set', fields: { VAR: { id: variable } }, inputs: { VALUE: num(0) } } },
          },
          next: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: message } } } } } },
        },
      },
    },
  };
}

export const program = {
  variables: VARS.map((name) => ({ name, id: name })),
  blocks: {
    languageVersion: 0,
    blocks: FUNCTIONS.map(([name, variable, delta, message], i) => ({
      type: 'procedures_defnoreturn',
      x: (i % 4) * 560,
      y: Math.floor(i / 4) * 360,
      fields: { NAME: name },
      inputs: { STACK: body(variable, delta, message) },
    })),
  },
};
