// d3 showcase: Fifty Years of Records
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Fifty Years of Records',
  summary:
    'The RIAA\'s revenue table told as a scroll story: a sticky chart that morphs between one line, a stack of formats and shares of each year, with every figure in the copy computed from the rows. The last chapter hands over a brush strip that zooms the years and a bisector readout of any year\'s breakdown.',
  tags: [
    'stack',
    'stackOffsetExpand',
    'area',
    'line',
    'curveMonotoneX',
    'scaleUtc',
    'scaleLinear',
    'axisLeft',
    'axisBottom',
    'brushX',
    'brush.move',
    'bisector',
    'rollup',
    'utcFormat',
    'format',
    'transition',
    'csvParse',
  ],
  docs: [
    'repo/docs/d3-array/group.md',
    'repo/docs/d3-array/bisect.md',
    'repo/docs/d3-shape/stack.md',
    'repo/docs/d3-shape/area.md',
    'repo/docs/d3-shape/line.md',
    'repo/docs/d3-shape/curve.md',
    'repo/docs/d3-scale/time.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-axis.md',
    'repo/docs/d3-brush.md',
    'repo/docs/d3-time-format.md',
    'repo/docs/d3-format.md',
    'repo/docs/d3-dsv.md',
    'repo/docs/d3-transition/modifying.md',
  ],
  added: '2026-12-19',
});
