// d3 example: Every distribution, sampled live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Every distribution, sampled live',
  summary:
    'Twelve d3-random generators (uniform, int, normal, log-normal, Bates, Irwin–Hall, exponential, Pareto, gamma, beta, Weibull, Poisson), all drawing from one seeded randomLcg, fill their histograms forty samples at a time until each shape is plain.',
  section: 'd3-random',
  tags: ['randomUniform', 'randomInt', 'randomNormal', 'randomLogNormal', 'randomBates', 'randomIrwinHall', 'randomExponential', 'randomPareto', 'randomGamma', 'randomBeta', 'randomWeibull', 'randomPoisson', 'random.source', 'randomLcg', 'bin'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-random.md', 'repo/docs/d3-array/bin.md', 'repo/docs/d3-timer.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
