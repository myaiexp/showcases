// d3 showcase: Margin of Error
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Margin of Error',
  summary:
    'A made-up city of 10,000 voters on a canvas, and a pollster who asks a few of them. Each poll flashes its sample, drops its result into a dot-plot histogram that slowly takes the bell shape, and adds its 95% interval to a strip where the lines that miss the truth turn red. It composes seeded random, binning, log and linear scales, axes and transitions to show why four times the sample only roughly halves the margin.',
  tags: [
    'randomLcg',
    'bin',
    'mean',
    'deviation',
    'scaleLog',
    'scaleLinear',
    'axisBottom',
    'selection.join',
    'transition',
    'easeBounceOut',
    'timer',
    'format',
  ],
  docs: [
    'repo/docs/d3-random.md',
    'repo/docs/d3-array/bin.md',
    'repo/docs/d3-array/summarize.md',
    'repo/docs/d3-scale/log.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-axis.md',
    'repo/docs/d3-selection/joining.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-ease.md',
    'repo/docs/d3-timer.md',
    'repo/docs/d3-format.md',
  ],
  added: '2026-12-19',
});
