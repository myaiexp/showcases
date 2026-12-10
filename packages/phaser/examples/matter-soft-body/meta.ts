// phaser example: Matter: Soft Body
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Soft Body',
  summary:
    'matter.add.softBody builds a grid of small circles joined by stiff constraints, with cross braces, so the whole mesh squashes and wobbles when it drops. A second heavier block lands on it.',
  section: 'Matter Physics',
  tags: ['matter.add.softBody', 'crossBrace', 'constraintOptions', 'stiffness'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
