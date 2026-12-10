// shiki example: Your own shorthands from a bundle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your own shorthands from a bundle',
  summary:
    'createBundledHighlighter turns a map of lazy imports into a createHighlighter of your own, and createSingletonShorthands gives it async codeToHtml-style functions. Only TypeScript, CSS and two themes can be named; each is imported the first time it is used, and the singleton reports what it has loaded.',
  section: 'Engines and Bundles',
  tags: ['createBundledHighlighter', 'createSingletonShorthands', 'getSingletonHighlighter', 'codeToHtml', 'createJavaScriptRegexEngine'],
  docs: [
    'repo/docs/guide/shorthands.md',
    'repo/docs/guide/bundles.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
