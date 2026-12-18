// party-js example: Bubble bath
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bubble bath',
  summary:
    'Bubbles are a custom shape (rim, film and highlight drawn with the canvas API) rising on negative gravity with normal()-distributed sizes. A pop behavior ends any bubble under a click by setting its lifetime to its age, and every pop spawns a small burst of droplets where the bubble was.',
  section: 'Highlights',
  tags: ['custom shape', 'Behavior', 'Particle.lifetime', 'normal', 'gravity (negative)', 'measureTarget', 'particle space'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
