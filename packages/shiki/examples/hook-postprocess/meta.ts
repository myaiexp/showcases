// shiki example: postprocess edits the HTML string
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'postprocess edits the HTML string',
  summary:
    'postprocess runs last and works on the finished HTML string, so it can wrap or rewrite it with plain string operations. Here it adds window chrome around the block and stamps the character count of Shiki output into the title bar.',
  section: 'Transformers',
  tags: ['postprocess', 'codeToHtml', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
