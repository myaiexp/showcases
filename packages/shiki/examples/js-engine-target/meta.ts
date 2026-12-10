// shiki example: JavaScript engine: target
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JavaScript engine: target',
  summary:
    'The JavaScript engine converts Oniguruma patterns for a chosen runtime, set with target. A grammar using a character class intersection needs the RegExp v flag, so target ES2018 refuses it while ES2024 highlights consonant runs; auto picks for the browser you are in.',
  section: 'Engines and Bundles',
  tags: ['createJavaScriptRegexEngine', 'target', 'createHighlighterCore', 'engine'],
  docs: [
    'repo/docs/guide/regex-engines.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
