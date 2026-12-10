// phaser example: Matter: intersectRay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: intersectRay',
  summary:
    'matter.intersectRay casts a segment from a fixed point and returns every body on its path. A rotating beam is drawn up to the first hit, and the bodies it touches are tinted.',
  section: 'Matter Physics',
  tags: ['intersectRay', 'intersectPoint', 'Graphics.lineBetween', 'setTint'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
