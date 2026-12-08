// monaco-editor example: Save and restore view state
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Save and restore view state",
  summary: "saveViewState and restoreViewState give each model its own cursor, selection and scroll position when one editor switches between them.",
  section: "Models & editing",
  tags: ['saveViewState', 'restoreViewState', 'setModel', 'createModel'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
