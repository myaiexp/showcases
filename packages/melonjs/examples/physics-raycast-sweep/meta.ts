// melonjs example: adapter.raycast: the nearest body along a line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'adapter.raycast: the nearest body along a line',
  summary:
    'A beam sweeps around an emitter and asks the adapter for the nearest hit between its two ends. The beam stops at the point the ray reports and the struck crate lights up.',
  section: 'Physics',
  tags: ['adapter.raycast', 'Vector2d', 'RaycastHit', 'Renderable.update', 'renderer.strokeLine'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
