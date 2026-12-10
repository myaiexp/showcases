// shiki example: Do both engines agree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Do both engines agree',
  summary:
    'One snippet in each of five languages is highlighted by a JavaScript-engine highlighter and an Oniguruma one, and the two HTML strings are compared. A match is shown with the token count; the docs say every built-in language is supported by the JavaScript engine.',
  section: 'Engines and Bundles',
  tags: ['createJavaScriptRegexEngine', 'createOnigurumaEngine', 'createHighlighter', 'codeToHtml'],
  docs: [
    'repo/docs/guide/regex-engines.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
