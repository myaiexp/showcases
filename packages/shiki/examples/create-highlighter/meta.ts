// shiki example: A highlighter instance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A highlighter instance",
  summary:
    "Type and watch the render time: after one awaited createHighlighter with its themes and languages listed up front, every codeToHtml call is synchronous and takes a fraction of a millisecond. The docs ask for one long-lived instance, disposed when no longer needed.",
  section: "Usage",
  tags: ["createHighlighter", "codeToHtml", "dispose", "themes", "langs"],
  docs: ["repo/docs/guide/install.md", "repo/docs/guide/best-performance.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
