// d3 example: Seeded randomness you can replay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded randomness you can replay',
  summary:
    'Three random walks redrawn every few seconds. The top two take randomNormal.source(randomLcg(seed)) and trace the same path every time; the bottom one uses the default Math.random source and never repeats. Change the seed to get a new, still identical, pair.',
  section: 'd3-random',
  tags: ['randomLcg', 'random.source', 'randomNormal', 'fcumsum', 'line'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-random.md', 'repo/docs/d3-array/add.md', 'repo/docs/d3-shape/line.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
