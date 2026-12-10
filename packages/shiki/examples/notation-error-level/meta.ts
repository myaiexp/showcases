// shiki example: transformerNotationErrorLevel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationErrorLevel',
  summary:
    'The notations error, warning and info mark a line as highlighted plus a level class, so editor-style messages can be coloured. Each level gets its own tint and gutter mark here, and the lines carry both classes highlighted and the level.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationErrorLevel', '[!code error]', '[!code warning]', '[!code info]'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-error-level.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
