// charming example: Terminal toString: the grid as text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal toString: the grid as text',
  summary:
    'renderer.toString() returns the terminal\'s grid as plain text, one line per row, with a middle dot for empty cells. It is the same picture as the canvas, so it can be copied, logged or tested; here the text is shown live beside the canvas as a wave moves through it.',
  section: 'Terminal',
  tags: ['renderer.toString', 'cm.terminal', 'cm.point', 'cm.link'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
