// charming example: Terminal point: stroke0, stroke1, stroke2
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal point: stroke0, stroke1, stroke2',
  summary:
    'A point\'s cell can be given in parts: stroke0 is the character, stroke1 the foreground colour and stroke2 the background, each its own accessor. A wave of cells over a whole grid picks its glyph from a ramp, its colour from d3\'s turbo and its background from a dimmer tone.',
  section: 'Terminal',
  tags: ['cm.point', 'stroke0', 'stroke1', 'stroke2', 'cm.terminal'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
