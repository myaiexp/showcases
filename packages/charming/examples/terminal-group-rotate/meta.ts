// charming example: Terminal group: translate and rotate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal group: translate and rotate',
  summary:
    'A group moves and turns the shapes appended to it, and the terminal\'s rasteriser honours it. Each datum makes one group, so eight arms, each a link and a glyph at its tip, share a pivot and spin; the whole wheel also turns the other way as the arms are numbered.',
  section: 'Terminal',
  tags: ['cm.group', 'rotate', 'x', 'y', 'cm.terminal', 'cm.link', 'cm.point'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
