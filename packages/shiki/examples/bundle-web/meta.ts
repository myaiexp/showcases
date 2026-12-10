// shiki example: The web bundle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The web bundle',
  summary:
    'shiki/bundle/web exports the same API as shiki but ships only the common web languages, so its shorthands know HTML, CSS, JavaScript, TypeScript, JSON, Markdown and a few frameworks. Languages outside it, like Rust or Go, fail with an error, which is shown as the card cycles through both kinds.',
  section: 'Engines and Bundles',
  tags: ['shiki/bundle/web', 'codeToHtml', 'bundledLanguagesInfo', 'bundles'],
  docs: [
    'repo/docs/guide/bundles.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
