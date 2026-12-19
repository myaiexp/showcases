// pretext showcase: a paragraph whose every word hangs on a spring
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Spring Type',
  summary:
    'A short passage where every word is its own element on a spring. Pretext decides where each word belongs for the column width, the alignment (left, centre, justify, balance) and the tracking; the words chase those targets, so a reflow is a ripple. Drag the rule on the right edge, nudge the words with the pointer, or press Next to let the passage fall and a new one rise.',
  tags: [
    'prepareWithSegments',
    'layoutWithLines',
    'walkLineRanges',
    'measureLineStats',
    'measureNaturalWidth',
    'letterSpacing',
    'segments',
    'kinds',
    'widths',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
