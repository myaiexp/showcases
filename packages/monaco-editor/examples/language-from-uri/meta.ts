// monaco-editor example: Language from the URI
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Language from the URI',
  summary: 'createModel is called with no language: Monaco reads the file name in each URI, from config.json and main.py to a bare Dockerfile, and picks the language, shown under the editor.',
  section: 'Concepts',
  tags: ['createModel', 'Uri.parse', 'getLanguageId', 'setModel'],
  docs: ['repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
