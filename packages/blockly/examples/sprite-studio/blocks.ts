// Sprite blocks with pixel-grid fields, and a generator for their frames
import * as Blockly from 'blockly';
import { registerFieldColour } from '@blockly/field-colour';
// Importing the bitmap plugin registers `field_bitmap`.
import '@blockly/field-bitmap';

registerFieldColour();

// Module level: block types are page-wide, so they are defined once per page.
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'sprite_studio_animation',
    message0: 'sprite %1 at %2 fps in %3',
    args0: [
      { type: 'field_input', name: 'NAME', text: 'invader' },
      { type: 'field_number', name: 'FPS', value: 3, min: 1, max: 12, precision: 1 },
      { type: 'field_colour', name: 'COLOUR', colour: '#33ff99' },
    ],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'FRAMES', check: 'Frame' }],
    colour: 200,
  },
  {
    type: 'sprite_studio_frame',
    message0: 'frame %1',
    args0: [
      {
        type: 'field_bitmap',
        name: 'PIXELS',
        width: 10,
        height: 8,
        // Scales the grid on the block; the editor keeps its own size.
        fieldHeight: 64,
        colours: { filled: '#e8ecf4', empty: '#2a2f3a' },
      },
    ],
    previousStatement: 'Frame',
    nextStatement: 'Frame',
    colour: 230,
  },
]);

// A custom generator whose output is JSON: an animation is an object, its frames an array.
export const spriteGenerator = new Blockly.CodeGenerator('Sprites');
spriteGenerator.scrub_ = (block, code, thisOnly) => {
  const next = block.nextConnection?.targetBlock();
  return next && !thisOnly ? `${code},\n${spriteGenerator.blockToCode(next)}` : code;
};
spriteGenerator.forBlock['sprite_studio_frame'] = (block) => JSON.stringify(block.getFieldValue('PIXELS'));
spriteGenerator.forBlock['sprite_studio_animation'] = (block) =>
  `{"id": ${JSON.stringify(block.id)}, "name": ${JSON.stringify(block.getFieldValue('NAME'))}, ` +
  `"fps": ${Number(block.getFieldValue('FPS'))}, "colour": ${JSON.stringify(block.getFieldValue('COLOUR'))}, ` +
  `"frames": [${spriteGenerator.statementToCode(block, 'FRAMES')}]}`;

export const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'sprite_studio_animation' },
    { kind: 'block', type: 'sprite_studio_frame' },
  ],
};

/** Rows of a 10×8 grid from a picture made of '#' and '.'. */
const art = (...rows: string[]) => rows.map((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
const frame = (pixels: number[][], next?: object) => ({
  type: 'sprite_studio_frame',
  fields: { PIXELS: pixels },
  ...(next ? { next: { block: next } } : {}),
});

export const program = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'sprite_studio_animation',
        id: 'invader',
        x: 20,
        y: 20,
        fields: { NAME: 'invader', FPS: 3, COLOUR: '#33ff99' },
        inputs: {
          FRAMES: {
            block: frame(
              art('..#....#..', '...#..#...', '..######..', '.##.##.##.', '##########', '#.######.#', '#.#....#.#', '...##.##..'),
              frame(art('..#....#..', '#..#..#..#', '#.######.#', '###.##.###', '##########', '.########.', '..#....#..', '.#......#.')),
            ),
          },
        },
      },
      {
        type: 'sprite_studio_animation',
        id: 'heart',
        x: 20,
        y: 330,
        fields: { NAME: 'heart', FPS: 6, COLOUR: '#ff4f7b' },
        inputs: {
          FRAMES: {
            block: frame(
              art('..........', '..##..##..', '.########.', '.########.', '..######..', '...####...', '....##....', '..........'),
              frame(
                art('.###..###.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....'),
                frame(art('..........', '..##..##..', '.########.', '.########.', '..######..', '...####...', '....##....', '..........')),
              ),
            ),
          },
        },
      },
    ],
  },
};
