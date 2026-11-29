// charming example: Pretext repeat: false
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext repeat: false',
  summary:
    'By default the text starts over when it runs out, so a shape is always full. With repeat: false layout stops at the end of the string. Two circles of one size grow and shrink: the left repeats the sentence, the right says it once and leaves the rest of the shape empty.',
  section: 'Pretext',
  tags: ['cm.layoutTextInPath', 'repeat', 'canvas'],
  docs: ['repo/docs/pretext.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
