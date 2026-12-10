// shiki example: this.source and this.tokens
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'this.source and this.tokens',
  summary:
    'Inside a hook, this.source is the original code and this.tokens the themed token matrix. The code hook uses both to append a footer with the line, token and character counts; in the full view you can edit the code and watch the footer follow.',
  section: 'Transformers',
  tags: ['this.source', 'this.tokens', 'code', 'ShikiTransformerContext', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
