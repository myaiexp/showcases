// d3 showcase: Votes into Seats
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Votes into Seats',
  summary:
    'Seven made-up parties share a 200-seat parliament. Drag a divider in the vote bar, switch between D\u2019Hondt, Sainte-Lagu\u00eb and Hare, or cut the country into 1, 13, 40 or 200 districts, and the seats of a hemicycle flow from party to party while the Gallagher index says how unfair the result is. It composes drag, shapes, scales, seeded random, HCL interpolation and transitions into one explorable explanation of why district size decides who is shut out.',
  tags: [
    'drag',
    'arc',
    'arc.cornerRadius',
    'scaleBand',
    'scaleLinear',
    'scaleOrdinal',
    'transition',
    'transition.attrTween',
    'transition.textTween',
    'selection.join',
    'interpolateHcl',
    'randomNormal.source',
    'randomLcg',
    'cumsum',
    'format',
  ],
  docs: [
    'repo/docs/d3-drag.md',
    'repo/docs/d3-shape/arc.md',
    'repo/docs/d3-scale/band.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-scale/ordinal.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-selection/joining.md',
    'repo/docs/d3-interpolate/color.md',
    'repo/docs/d3-random.md',
    'repo/docs/d3-array/add.md',
    'repo/docs/d3-format.md',
  ],
  added: '2026-12-19',
});
