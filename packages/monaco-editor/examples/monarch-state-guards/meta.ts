// monaco-editor example: State guards with $S2 and $1==$S2
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'State guards with $S2 and $1==$S2',
  summary: 'The tokenizer state names the open tag, and a guard accepts a closing tag only when its name equals it; a mismatch is invalid.',
  section: 'Monarch',
  tags: ['$S2', '$1==$S2', 'cases', 'next'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
