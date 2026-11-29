// charming example: Terminal figlet alignment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal figlet alignment',
  summary:
    'textAlign (start, center, end) and textBaseline (top, middle, bottom) say which corner of a banner sits on the x, y position. A banner hops through all nine combinations around a fixed marker, and the caption names the one in use.',
  section: 'Terminal',
  tags: ['cm.figlet', 'textAlign', 'textBaseline', 'textBBox', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
