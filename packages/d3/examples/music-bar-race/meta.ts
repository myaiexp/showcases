// d3 example: Formats racing through the years
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formats racing through the years',
  summary:
    'The top music formats by US revenue, year by year from 1973 to 2018, as a bar chart race. A keyed selection.join keeps each format’s bar and slides it to its new rank; values count up with transition.textTween, and a d3.interval drives the years.',
  section: 'Highlights',
  tags: ['selection.join', 'selection.data', 'transition', 'transition.textTween', 'interpolateRound', 'scaleBand', 'easeLinear', 'interval', 'group', 'sort'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-selection/joining.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-transition/timing.md',
    'repo/docs/d3-transition/selecting.md',
    'repo/docs/d3-interpolate/value.md',
    'repo/docs/d3-scale/band.md',
    'repo/docs/d3-ease.md',
    'repo/docs/d3-timer.md',
    'repo/docs/d3-array/group.md',
    'repo/docs/d3-array/sort.md',
    'repo/docs/public/data/riaa-us-revenue.csv',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
