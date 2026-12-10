// phaser example: Graphics canvas transforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Graphics canvas transforms',
  summary:
    'translateCanvas, rotateCanvas and scaleCanvas change where later draws land, and save and restore bracket them. Nested transforms here build a spinning spiral of squares from one fillRect call.',
  section: 'Graphics and Shapes',
  tags: ['save', 'restore', 'translateCanvas', 'rotateCanvas', 'scaleCanvas'],
  docs: ['repo/skills/graphics-and-shapes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
