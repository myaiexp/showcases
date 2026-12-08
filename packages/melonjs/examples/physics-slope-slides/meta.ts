// melonjs example: Slopes in the SAT world: bodies slide, with no surface friction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slopes in the SAT world: bodies slide, with no surface friction',
  summary:
    'Balls land on a static polygon ramp and slide down it at a constant offset from the surface, accelerating all the way, because the built-in adapter has no surface friction. Rigid-body adapters hold a body still there.',
  section: 'Physics',
  tags: ['Polygon', 'bodyDef', 'type static', 'frictionAir', 'Ellipse'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
