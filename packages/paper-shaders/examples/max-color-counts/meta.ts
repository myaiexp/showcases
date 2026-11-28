// Paper Shaders example: the Meta exports and colour limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour limits per shader',
  summary:
    'Each shader with a colour list exports a …Meta object with its limits (maxColorCount, and maxBallsCount, maxSpots, maxNoiseIterations, maxCrumpleCount or maxSamples where they apply), because colours live in fixed-size GLSL arrays. Metaballs here go from one colour up to its maximum of 8 by changing u_colorsCount alone, with all 20 balls.',
  section: 'Colors & utilities',
  tags: ['metaballsMeta', 'maxColorCount', 'maxBallsCount', 'u_colorsCount', 'meshGradientMeta', 'pulsingBorderMeta'],
  docs: [
    'repo/packages/shaders/src/index.ts',
    'repo/packages/shaders/src/shaders/metaballs.ts',
    'repo/packages/shaders-react/src/shaders/metaballs.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
