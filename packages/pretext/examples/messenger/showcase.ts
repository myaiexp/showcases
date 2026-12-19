// pretext showcase: Messenger
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Messenger',
  summary:
    'A crew group chat of five thousand messages, every bubble shrink-wrapped and every height known before anything is painted. Scroll up to load older ones without a jump, resize to re-measure the whole history, search all of it and jump to a hit, or write to the crew and watch them answer.',
  tags: [
    'prepareRichInline',
    'measureRichInlineStats',
    'walkRichInlineLineRanges',
    'materializeRichInlineLineRange',
    'prepare',
    'layout',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
