// pts example: Noise Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise Grid',
  summary:
    'Create.noisePts turns a grid into Perlin Noise points. Stepping each Noise and reading noise2D makes a smooth field that drives dot size, colour and the angle of a small tick.',
  section: 'Create',
  tags: ['Create.noisePts', 'Noise.step', 'Noise.noise2D', 'Create.gridPts'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
