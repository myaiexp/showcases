// shiki example: Indent guides with the indent option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Indent guides with the indent option',
  summary:
    'The indent option says how many spaces make one level: 2 by default, a number, or false to turn the guides off. The same code indented with four spaces gets guides at every second step with the default and at every step with indent 4.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderIndentGuides', 'indent', 'false'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-indent-guides.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
