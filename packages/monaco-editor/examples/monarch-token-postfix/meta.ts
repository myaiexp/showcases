// monaco-editor example: tokenPostfix and theme rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'tokenPostfix and theme rules',
  summary: 'tokenPostfix changes every token\'s name suffix, and a theme rule for keyword.mine applies only while the postfix is .mine.',
  section: 'Monarch',
  tags: ['tokenPostfix', 'defineTheme', 'monaco.editor.tokenize'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
