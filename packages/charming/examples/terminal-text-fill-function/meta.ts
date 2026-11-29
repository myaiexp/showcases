// charming example: Terminal text with a per-character fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal text with a per-character fill',
  summary:
    'On the terminal cm.text draws one character per cell, and its fill can be a function called for each character with its column, row and the text\'s width and height. Because options that are functions run per datum, the accessor returns the function. Here a rainbow wave rolls through three lines.',
  section: 'Terminal',
  tags: ['cm.text', 'fill function', 'textAlign', 'textBaseline', 'cm.terminal'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
