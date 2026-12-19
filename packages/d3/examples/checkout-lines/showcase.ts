// d3 showcase: Checkout Lines
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Checkout Lines',
  summary:
    'Two identical supermarkets, the same seeded customers walking into both: one has a line per till, the other a single snake queue. A discrete-event model plays on one d3.timer while rolling mean-wait lines and histograms of waits build for each shop on shared scales, and a curve of mean wait against busyness shows how sharply waits rise as the tills near full.',
  tags: [
    'randomExponential',
    'randomLogNormal',
    'randomLcg',
    'timer',
    'bin',
    'quantile',
    'bisector',
    'scaleLinear',
    'axisBottom',
    'axisLeft',
    'line',
    'area',
    'curveMonotoneX',
    'easeCubicInOut',
    'format',
    'selection.join',
  ],
  docs: [
    'repo/docs/d3-random.md',
    'repo/docs/d3-timer.md',
    'repo/docs/d3-array/bin.md',
    'repo/docs/d3-array/summarize.md',
    'repo/docs/d3-array/bisect.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-axis.md',
    'repo/docs/d3-shape/line.md',
    'repo/docs/d3-shape/area.md',
    'repo/docs/d3-shape/curve.md',
    'repo/docs/d3-ease.md',
    'repo/docs/d3-format.md',
    'repo/docs/d3-selection/joining.md',
  ],
  added: '2026-12-19',
});
