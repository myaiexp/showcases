// phaser example: Angle.Between and RotateTo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Angle.Between and RotateTo',
  summary:
    'A turret turns toward a moving target with Angle.Between for the goal and Angle.RotateTo for a smoothed step. A range ring uses Distance.Between, and the readout shows the shortest signed angle between the two.',
  section: 'Geometry and Math',
  tags: ['Math.Angle.Between', 'Math.Angle.RotateTo', 'Math.Distance.Between', 'Math.Angle.ShortestBetween', 'Math.Wrap'],
  docs: ['repo/skills/geometry-and-math/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
