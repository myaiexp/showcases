// monaco-editor example: One model, two editors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One model, two editors',
  summary: 'Two editors created with the same model: they keep separate cursors, scroll positions and options, but every edit in one appears in the other, because the text lives in the model.',
  section: 'Concepts',
  tags: ['createModel', 'model', 'onDidChangeContent', 'getVersionId'],
  docs: ['repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
