// pretext showcase: a brick-breaker whose bricks are the words of a paragraph
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Word Breakout',
  summary:
    'The paragraph is the wall. Pretext sizes the type so the text fills the wall, and the bricks are the words themselves, placed from the line ranges and segment widths. Break a word and it shatters into falling letters, the paragraph is laid out again without it, and the remaining words glide into the gap. Drag anywhere to move the paddle, tap or press Space to launch, and hit the accent-coloured words to widen it.',
  tags: [
    'prepareWithSegments',
    'layoutWithLines',
    'layout',
    'measureLineStats',
    'segment widths',
    'segment kinds',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
