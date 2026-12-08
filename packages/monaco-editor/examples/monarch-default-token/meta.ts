// monaco-editor example: defaultToken invalid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'defaultToken invalid',
  summary: 'Setting defaultToken to invalid paints every character without a rule in the theme\'s error colour, which makes gaps easy to find.',
  section: 'Monarch',
  tags: ['defaultToken', 'invalid', 'setMonarchTokensProvider'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
