// melonjs example: Text Outlines: paintOrder and lineJoin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text Outlines: paintOrder and lineJoin',
  summary:
    'Text strokes its outline behind the glyphs by default, so thick outlines stay legible; paintOrder fill puts it over them. lineJoin round, bevel and miter set the corners, and miterLimit tames miter spikes.',
  section: 'UI and text',
  tags: ['Text', 'strokeStyle', 'lineWidth', 'paintOrder', 'lineJoin', 'miterLimit'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-ui-and-text/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
