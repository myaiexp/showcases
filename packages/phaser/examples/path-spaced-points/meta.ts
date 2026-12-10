// phaser example: Spaced points and tangents
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spaced points and tangents',
  summary:
    'getSpacedPoints samples a path at equal distances, and getTangent gives the direction at each sample. A wave-shaped path is sampled with a changing number of points, drawn as dots with tangent ticks, and its length and bounds are measured.',
  section: 'Curves and Paths',
  tags: ['path.getSpacedPoints', 'getTangent', 'getLength', 'getPoints', 'getBounds'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
