// shiki example: Shiki highlighting languages Monaco lacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shiki highlighting languages Monaco lacks",
  summary:
    'Zig, Nix, Gleam and Prisma have no grammar in Monaco, so each id is registered and Shiki colours them. A select switches the editor\'s language between them.',
  section: "@shikijs/monaco",
  tags: ['shikiToMonaco', 'monaco.languages.register', 'setModelLanguage', 'getLanguages'],
  docs: [
    'repo/docs/packages/monaco.md',
    'repo/packages/monaco/src/index.ts',
    'repo/packages/monaco/src/tokenizer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
