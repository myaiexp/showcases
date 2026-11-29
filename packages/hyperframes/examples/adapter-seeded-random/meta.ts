// hyperframes example: Seeded randomness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded randomness',
  summary:
    'Ninety fireflies get their size, position, speed and sway from a small mulberry32 generator seeded with 2024, so the field is identical on every run, every loop and every seek. Math.random() would break the determinism contract; every tween also has an explicit position and a finite repeat.',
  section: 'Frame adapters',
  tags: ['mulberry32', 'seeded random', 'determinism', 'gsap.fromTo', 'repeat', 'yoyo'],
  docs: [
    'repo/docs/concepts/determinism.mdx',
    'repo/docs/concepts/frame-adapters.mdx',
    'repo/docs/guides/gsap-animation.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
