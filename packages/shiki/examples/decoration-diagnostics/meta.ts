// shiki example: Several decorations at once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Several decorations at once',
  summary:
    'A decorations array can hold many ranges at once, and one may sit inside another. Errors get a red wavy underline, warnings a yellow one and a nested range inside an error gets its own box, like an editor with diagnostics on.',
  section: 'Decorations',
  tags: ['decorations', 'nested', 'properties', 'DecorationItem', 'codeToHtml'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
