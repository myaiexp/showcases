// monaco-editor example: Unicode highlighting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Unicode highlighting",
  summary: "unicodeHighlight boxes look-alike, invisible and non-ASCII characters so a Cyrillic \"а\" cannot hide in Latin code.",
  section: "Editor options",
  tags: ['unicodeHighlight', 'ambiguousCharacters', 'invisibleCharacters', 'nonBasicASCII', 'allowedCharacters'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
