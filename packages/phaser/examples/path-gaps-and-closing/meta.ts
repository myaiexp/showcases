// phaser example: Path gaps, closing and ellipse arcs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path gaps, closing and ellipse arcs',
  summary:
    'moveTo lifts the pen to leave a gap, closePath joins the end back to the start, and circleTo and ellipseTo add arcs. Three small paths show each, and random points on the closed one use getRandomPoint.',
  section: 'Curves and Paths',
  tags: ['path.moveTo', 'closePath', 'autoClose', 'circleTo', 'ellipseTo', 'getRandomPoint'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
