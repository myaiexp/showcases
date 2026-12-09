// tsparticles example: SVG path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SVG path',
  summary:
    'The svg generator moves particles along SVG path data given inline, here a figure eight; manualParticles starts them all at the centre so they trace one shape.',
  section: 'Paths',
  tags: [
    'move.path.generator',
    'svgPathGenerator',
    'move.path.options.path.data',
    'move.path.options.scale',
    'manualParticles',
  ],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/svg/README.md',
    'repo/markdown/Options/ManualParticles.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
