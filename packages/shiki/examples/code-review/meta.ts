// shiki example: Code review
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code review',
  summary:
    'A pull-request style diff with added and removed lines, a flagged error, a warning and a highlighted name. All of it comes from [!code ++], [!code error] and [!code word:…] comments in the source: the notation transformers read them, mark the lines with classes and strip the comments out.',
  section: 'Highlights',
  tags: [
    'transformerNotationDiff',
    'transformerNotationErrorLevel',
    'transformerNotationWordHighlight',
    'transformerRenderLineNumber',
    'transformers',
  ],
  docs: ['repo/docs/packages/transformers.md', 'repo/docs/guide/transformers.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
