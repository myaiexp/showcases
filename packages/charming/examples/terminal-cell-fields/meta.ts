// charming example: Terminal cell fields: ch, fg, bg
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal cell fields: ch, fg, bg',
  summary:
    'A cell is an object with ch (default a space), fg (default white) and bg (default none). Five cells show what each field does alone and together, while the character, the foreground and the background cycle so you see which field moves what.',
  section: 'Terminal',
  tags: ['cell', 'ch', 'fg', 'bg', 'cm.point', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
