// melonjs example: Built-in physics: bodyDef, static floor and world gravity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Built-in physics: bodyDef, static floor and world gravity',
  summary:
    'Crates and discs with a dynamic bodyDef fall onto a static floor in the default SAT world. The slider changes adapter.gravity, a vector in pixels per step squared, so the whole fall changes feel.',
  section: 'Physics',
  tags: ['bodyDef', 'type dynamic', 'type static', 'Rect', 'Ellipse', 'collision.types', 'app.world.adapter.gravity', 'world.physic'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
