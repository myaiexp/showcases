// tegaki example: Element Pressure Attribute
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element Pressure Attribute',
  summary:
    'The pressure attribute (0 to 1) sets how much the ink\'s width follows the pen pressure the bundle recorded, 0 giving each stroke one even width; a slider rewrites it with setAttribute, next to the pixel-ratio and segment-size shortcut attributes.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'pressure', 'pixel-ratio', 'segment-size', 'attributes'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
