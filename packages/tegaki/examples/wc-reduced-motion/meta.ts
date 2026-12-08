// tegaki example: Element Reduced Motion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element Reduced Motion',
  summary:
    'The reduced-motion attribute decides whether the element writes or shows finished text: \'never\' (the default) always animates, \'always\' draws the text complete at once, and \'user\' follows the visitor\'s OS setting.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'reduced-motion', 'always', 'never', 'user'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
