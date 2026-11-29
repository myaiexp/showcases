// charming example: Terminal fontSize, fontFamily and fontWeight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal fontSize, fontFamily and fontWeight',
  summary:
    'Three terminals scroll the same text with different font options: a small size, a large bold weight and a serif family. The grid\'s cell is measured from the font, so the same cols and rows give three different pixel sizes.',
  section: 'Terminal',
  tags: ['fontSize', 'fontFamily', 'fontWeight', 'cm.terminal', 'cm.text'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
