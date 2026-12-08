// monaco-editor example: wordPattern
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'wordPattern',
  summary: 'A wordPattern keeps $user-name together as one word, which getWordAtPosition and word selection honour; a toggle shows the default splitting.',
  section: 'Monarch',
  tags: ['setLanguageConfiguration', 'wordPattern', 'getWordAtPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
