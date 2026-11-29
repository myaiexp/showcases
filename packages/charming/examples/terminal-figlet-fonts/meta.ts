// charming example: Terminal figlet: standard and ghost fonts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal figlet: standard and ghost fonts',
  summary:
    'cm.figlet draws text as an ASCII-art banner on the terminal renderer. Only the standard and ghost fonts are bundled; the same words are set in both, one above the other, and the words change every couple of seconds.',
  section: 'Terminal',
  tags: ['cm.figlet', 'fontFamily', 'standard', 'ghost', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
