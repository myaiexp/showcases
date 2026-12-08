// melonjs example: Typed pools: recycled Text labels with getPool(text)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typed pools: recycled Text labels with getPool(text)',
  summary:
    'Floating damage numbers rise and fade. Each label comes from getPool(text), is released after its tween, and is reused, so the count of distinct label objects stays small while the number spawned climbs.',
  section: 'Performance',
  tags: ['getPool', 'getPool(text).get', 'getPool(text).release', 'Container.removeChildNow', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
