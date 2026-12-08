// tegaki example: Element Attributes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element Attributes',
  summary:
    'A <tegaki-renderer> element made with document.createElement is configured only with attributes (font, text, loop, speed, playing); the controls call setAttribute and the readout prints the element\'s own markup.',
  section: 'Web component',
  tags: ['registerTegakiElement', 'tegaki-renderer', 'text', 'font', 'loop', 'speed', 'playing'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
