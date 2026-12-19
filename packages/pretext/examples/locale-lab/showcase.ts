// pretext showcase: a booking screen in six languages, fitted live
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Locale Lab',
  summary:
    'A ferry-booking phone screen in English, German, Finnish, French, Polish and Greek. Every label has a fitting policy (shrink then wrap, middle-truncate, balance, clamp, wrap chips) that Pretext applies with no DOM reads, and an audit grid checks every string in every language at once. Drag the phone edge or use the width buttons and watch the grid recolour; tap a cell to jump to that language and string.',
  tags: [
    'prepare',
    'prepareWithSegments',
    'measureNaturalWidth',
    'layout',
    'walkLineRanges',
    'layoutNextLineRange',
    'layoutWithLines',
    'prepareRichInline',
    'measureRichInlineStats',
    'walkRichInlineLineRanges',
    'setLocale',
    'soft hyphens',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
