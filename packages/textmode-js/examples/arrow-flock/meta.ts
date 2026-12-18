// textmode-js example: Arrow flock
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arrow flock',
  summary:
    "A flock of boids steered with TextmodeVector maths: separation, alignment and cohesion over nearby neighbours, plus a pull towards the mouse. Each boid is one > glyph turned to its velocity’s heading with charRotation, so the arrows show where every bird is going.",
  section: 'Highlights',
  tags: ['createVector', 'TextmodeVector', 'setMag', 'limit', 'heading', 'charRotation', 'mouse'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/docs/characters-and-colors.md', 'repo/api/textmode.js/classes/TextmodeVector.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
