// Robot blocks, their JavaScript, the toolbox and a wall-follower program
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';

const DIRECTIONS = [
  ['ahead', 'AHEAD'],
  ['to the left', 'LEFT'],
  ['to the right', 'RIGHT'],
];

// Module level: block types are page-wide, so they are defined once per page.
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'robot_maze_forward',
    message0: 'move forward',
    previousStatement: null,
    nextStatement: null,
    colour: 290,
  },
  {
    type: 'robot_maze_turn',
    message0: 'turn %1',
    args0: [{ type: 'field_dropdown', name: 'DIR', options: [['left ↺', 'LEFT'], ['right ↻', 'RIGHT']] }],
    previousStatement: null,
    nextStatement: null,
    colour: 290,
  },
  {
    type: 'robot_maze_if',
    message0: 'if path %1',
    args0: [{ type: 'field_dropdown', name: 'DIR', options: DIRECTIONS }],
    message1: 'do %1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    message2: 'else %1',
    args2: [{ type: 'input_statement', name: 'ELSE' }],
    previousStatement: null,
    nextStatement: null,
    colour: 210,
  },
  {
    type: 'robot_maze_until_goal',
    message0: 'repeat until 🏁 %1 %2',
    args0: [{ type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }],
    previousStatement: null,
    colour: 120,
    tooltip: 'Runs the blocks inside until the robot reaches the goal.',
  },
]);

javascriptGenerator.forBlock['robot_maze_forward'] = () => 'moveForward();\n';
javascriptGenerator.forBlock['robot_maze_turn'] = (block) => `turn('${block.getFieldValue('DIR')}');\n`;
javascriptGenerator.forBlock['robot_maze_if'] = (block, generator) => {
  const test = `isPath('${block.getFieldValue('DIR')}')`;
  const then = generator.statementToCode(block, 'DO');
  const otherwise = generator.statementToCode(block, 'ELSE');
  return `if (${test}) {\n${then}} else {\n${otherwise}}\n`;
};
javascriptGenerator.forBlock['robot_maze_until_goal'] = (block, generator) => {
  // addLoopTrap inserts INFINITE_LOOP_TRAP (when set) at the top of the loop body.
  const body = generator.addLoopTrap(generator.statementToCode(block, 'DO'), block);
  return `while (notDone()) {\n${body}}\n`;
};

export const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'robot_maze_forward' },
    { kind: 'block', type: 'robot_maze_turn' },
    { kind: 'block', type: 'robot_maze_turn', fields: { DIR: 'RIGHT' } },
    { kind: 'block', type: 'robot_maze_if' },
    { kind: 'block', type: 'robot_maze_until_goal' },
  ],
};

const forward = { type: 'robot_maze_forward' };
const turn = (dir: string, next?: object) => ({ type: 'robot_maze_turn', fields: { DIR: dir }, ...(next ? { next: { block: next } } : {}) });

/** The right-hand rule: keep a hand on the right wall and every perfect maze is solved. */
export const program = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'robot_maze_until_goal',
        x: 20,
        y: 20,
        // The program is the whole point, so it cannot be deleted, only edited.
        deletable: false,
        inputs: {
          DO: {
            block: {
              type: 'robot_maze_if',
              fields: { DIR: 'RIGHT' },
              inputs: {
                DO: { block: turn('RIGHT', forward) },
                ELSE: {
                  block: {
                    type: 'robot_maze_if',
                    fields: { DIR: 'AHEAD' },
                    inputs: { DO: { block: forward }, ELSE: { block: turn('LEFT') } },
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
