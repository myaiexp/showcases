// monaco-editor example: Disposables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Disposables',
  summary: 'An editor and a model with a fixed URI, disposed and created again in turn. A second model with the same URI cannot exist until the first is disposed, and a model passed in as model must be disposed besides its editor.',
  section: 'Concepts',
  tags: ['dispose', 'getModel', 'getModels', 'createModel', 'IDisposable'],
  docs: ['repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
