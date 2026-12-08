// tegaki example: Text Content or Text Attribute
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text Content or Text Attribute',
  summary:
    'The element\'s text comes from its text attribute or from its text content, and the attribute wins when both are set; three elements show the two sources and the tie.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'text', 'textContent'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
