// tegaki example: Element Fallback Font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element Fallback Font',
  summary:
    'Characters a bundle has no strokes for appear as plain text, without animation; the fallback-font attribute picks the CSS font family for them, shown here with the Hershey Script pen font and a star and Cyrillic.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'fallback-font', 'hershey-script'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
