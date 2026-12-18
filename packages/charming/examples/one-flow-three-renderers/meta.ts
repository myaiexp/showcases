// charming example: One flow, three renderers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One flow, three renderers',
  summary:
    "One drawing function, three renderers side by side: the same flow of bouncing rects draws on cm.canvas, cm.webgl and cm.terminal. The declarative flow separates what is drawn from how, so only two things change per renderer: the units (pixels, or cells on the terminal's grid) and what a fill is (a colour, or a terminal cell with a character).",
  section: 'Highlights',
  tags: ['cm.canvas', 'cm.webgl', 'cm.terminal', 'flow.renderer', 'cm.rect', 'cells'],
  docs: ['repo/docs/why-charming.md', 'repo/docs/flow.md', 'repo/docs/webgl.md', 'repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
