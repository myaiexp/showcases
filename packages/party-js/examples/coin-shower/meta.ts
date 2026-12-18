// party-js example: Coin shower
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Coin shower',
  summary:
    'Coins are a custom shape drawn with the canvas API on top of the lit fillStyle. They spin only around the vertical axis, so they flip edge-on, and a custom LightingFn raises the lighting coefficient to a high power for a short white glint. The finished promise counts the coins.',
  section: 'Highlights',
  tags: ['custom shape', 'LightingFn', 'lighting', 'randomSpin axis', 'randomOrientation axis', 'schedule.bursts', 'finished'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/samplers/vec3.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
