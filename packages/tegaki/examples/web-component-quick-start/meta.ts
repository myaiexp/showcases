// tegaki example: Web Component Quick Start
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Web Component Quick Start',
  summary:
    'The quick start without a framework: TegakiEngine.registerBundle(caveat) and registerTegakiElement() once, then a <tegaki-renderer font="Caveat" text="Hello World" loop> element that inherits its size from the page.',
  section: 'Getting started',
  tags: ['registerTegakiElement', 'TegakiEngine.registerBundle', '<tegaki-renderer>', 'font', 'text', 'loop'],
  docs: [
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
