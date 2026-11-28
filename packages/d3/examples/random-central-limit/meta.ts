// d3 example: Bates and Irwin–Hall turning normal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bates and Irwin–Hall turning normal',
  summary:
    'Histograms of randomBates(n), the mean of n uniform numbers, as n grows from 1 to 20: a flat box becomes a triangle, then a bell that hugs the normal density drawn over it. Irwin–Hall is the same sum before dividing by n.',
  section: 'd3-random',
  tags: ['randomBates', 'randomIrwinHall', 'random.source', 'randomLcg', 'bin', 'bin.thresholds', 'line'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-random.md', 'repo/docs/d3-array/bin.md', 'repo/docs/d3-shape/line.md', 'repo/docs/d3-transition.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
