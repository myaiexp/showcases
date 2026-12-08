// monaco-editor example: Inspect Tokens
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inspect Tokens',
  summary: 'The Developer: Inspect Tokens command shows the token type, language and colours of the token under the cursor.',
  section: 'Monarch',
  tags: ['editor.action.inspectTokens', 'setMonarchTokensProvider', 'editor.trigger'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
