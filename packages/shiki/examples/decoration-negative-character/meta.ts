// shiki example: Negative character counts from line end
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Negative character counts from line end',
  summary:
    'A negative character position counts from the end of the line, with -1 meaning the line end itself. Pairing a start of 0 with end -1 marks a whole line, and the card steps end through -1, -2 and -4 so you can watch the mark shrink from the right.',
  section: 'Decorations',
  tags: ['decorations', 'character', 'negative', 'Position', 'DecorationItem'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
