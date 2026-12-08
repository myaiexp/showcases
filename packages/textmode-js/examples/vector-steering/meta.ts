// textmode-js example: Vector steering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector steering',
  summary:
    'A glyph steered toward the mouse with TextmodeVector: copy(), sub(), setMag(), add() and limit(), plus mag() and heading() for the caption. A slider changes the speed limit.',
  section: 'Randomness and Noise',
  tags: ['createVector', 'TextmodeVector', 'copy', 'sub', 'setMag', 'add', 'limit', 'mag', 'heading'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createVector.md', 'repo/api/textmode.js/classes/TextmodeVector.md', 'repo/api/textmode.js/classes/TextmodeVector/methods/heading.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
