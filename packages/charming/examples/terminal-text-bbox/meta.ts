// charming example: Terminal textBBox: measuring a banner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal textBBox: measuring a banner',
  summary:
    'renderer.textBBox takes the same text options as a figlet or text shape and returns the cell rectangle it would cover, without drawing. The box measured for each word is stroked as a frame around the banner, and the caption reports its numbers.',
  section: 'Terminal',
  tags: ['renderer.textBBox', 'cm.figlet', 'cm.rect', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
