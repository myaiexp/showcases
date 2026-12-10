// shiki example: JavaScript engine against Oniguruma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JavaScript engine against Oniguruma',
  summary:
    'The same TypeScript is tokenized by a highlighter on the JavaScript RegExp engine and by one on the Oniguruma WebAssembly engine, timed with performance.now. The first run includes compiling the grammar, later runs show steady state, and the bars grow with the amount of code; which one wins depends on the language and the browser.',
  section: 'Engines and Bundles',
  tags: ['createJavaScriptRegexEngine', 'createOnigurumaEngine', 'createHighlighter', 'engine', 'codeToTokensBase'],
  docs: [
    'repo/docs/guide/regex-engines.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
