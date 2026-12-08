// tegaki example: Hello World
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hello World',
  summary:
    'The vanilla quick start: new TegakiEngine(container, { text, font, time }) with the bundled Caveat font writes Hello World stroke by stroke and starts over, sized by the container’s own font-size.',
  section: 'Getting started',
  tags: ['TegakiEngine', 'tegaki/fonts/caveat', 'uncontrolled', 'loop'],
  docs: [
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
