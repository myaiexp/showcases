// shiki example: JavaScript engine: forgiving
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JavaScript engine: forgiving',
  summary:
    'A tiny grammar uses the Oniguruma-only escape K, which the JavaScript engine cannot translate. In strict mode, the default, highlighting throws and the error is shown; with forgiving true the same grammar loads and highlights, best effort.',
  section: 'Engines and Bundles',
  tags: ['createJavaScriptRegexEngine', 'forgiving', 'createHighlighterCore', 'engine'],
  docs: [
    'repo/docs/guide/regex-engines.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
