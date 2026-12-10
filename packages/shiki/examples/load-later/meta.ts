// shiki example: Load themes and languages later
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Load themes and languages later",
  summary:
    "A highlighter starts with nothing loaded. Asking it for Python throws, as the docs warn; loadLanguage and loadTheme then bring the grammar and theme into the instance and the same synchronous call succeeds. Then Ruby, Go and Haskell, one by one.",
  section: "Usage",
  tags: ["createHighlighter", "loadLanguage", "loadTheme", "codeToHtml"],
  docs: ["repo/docs/guide/install.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
