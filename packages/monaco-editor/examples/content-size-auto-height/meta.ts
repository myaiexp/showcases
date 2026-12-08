// monaco-editor example: Auto-height editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Auto-height editor",
  summary: "onDidContentSizeChange reports the height of the content, so the host box can grow with the text instead of scrolling.",
  section: "Events",
  tags: ['onDidContentSizeChange', 'getContentHeight', 'layout', 'scrollBeyondLastLine', 'IContentSizeChangedEvent'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
