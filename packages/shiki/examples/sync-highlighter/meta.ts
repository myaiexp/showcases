// shiki example: createHighlighterCoreSync
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'createHighlighterCoreSync',
  summary:
    'With languages and themes passed as plain objects and a JavaScript-engine, a highlighter can be created without await, and every call is synchronous. The editor highlights on each keystroke inside the input handler, and loadLanguageSync adds CSS later without a promise.',
  section: 'Engines and Bundles',
  tags: ['createHighlighterCoreSync', 'loadLanguageSync', 'createJavaScriptRegexEngine', 'codeToHtml'],
  docs: [
    'repo/docs/guide/sync-usage.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
