// shiki example: Decorations added in preprocess
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decorations added in preprocess',
  summary:
    'A transformer can push decorations onto options.decorations during its preprocess hook, so a rule decides what to mark. This one finds every TODO and FIXME in the source with a regular expression and decorates each match; edit the text in the full view.',
  section: 'Decorations',
  tags: ['decorations', 'preprocess', 'transformers', 'options.decorations'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
