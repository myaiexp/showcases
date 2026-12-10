// shiki example: Indent guides sized by the meta string
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Indent guides sized by the meta string',
  summary:
    'The transformer also reads the indent size from the code fence meta, written as indent:4 in braces, which wins over the option. The meta string is passed with the meta option, as a markdown integration would, and changes the guides without touching the transformer.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderIndentGuides', 'meta', '__raw', '{indent:4}'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-indent-guides.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
