// monaco-editor example: Embedded languages with nextEmbedded
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Embedded languages with nextEmbedded',
  summary: '<sql> and <python> blocks hand their text to those languages\' own tokenizers, and nextEmbedded @pop returns to the host language at the closing tag.',
  section: 'Monarch',
  tags: ['nextEmbedded', '@rematch', '@pop', 'setMonarchTokensProvider'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
