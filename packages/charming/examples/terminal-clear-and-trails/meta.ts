// charming example: Terminal clear: erase or leave trails
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal clear: erase or leave trails',
  summary:
    'A terminal frame starts with cm.clear, which wipes the canvas to a colour. Leave it out and the characters drawn last frame stay on screen, so a moving glyph paints a trail. The example alternates the two every few seconds; a button also flips it in the full view.',
  section: 'Terminal',
  tags: ['cm.clear', 'fill', 'cm.terminal', 'trails'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
