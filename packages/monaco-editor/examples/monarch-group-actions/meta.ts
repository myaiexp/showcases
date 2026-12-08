// monaco-editor example: Actions for regex groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Actions for regex groups',
  summary: 'An array of actions gives each capture group of one regex its own token: name, spacing, equals sign and value.',
  section: 'Monarch',
  tags: ['tokenizer', 'action array', 'IMonarchLanguageRule'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
