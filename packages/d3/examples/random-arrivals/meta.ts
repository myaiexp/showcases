// d3 example: Exponential gaps, Poisson counts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Exponential gaps, Poisson counts',
  summary:
    'Events arrive on a scrolling strip with waiting times drawn from randomExponential(λ). Counting them per second builds a histogram (blue) that settles onto the shares of as many randomPoisson(λ) draws (yellow): two views of the same process.',
  section: 'd3-random',
  tags: ['randomExponential', 'randomPoisson', 'timer', 'scaleBand'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-random.md', 'repo/docs/d3-timer.md', 'repo/docs/d3-scale/band.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
