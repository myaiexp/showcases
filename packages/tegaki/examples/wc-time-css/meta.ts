// tegaki example: Element CSS Time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element CSS Time',
  summary:
    'With time="css" the element draws whatever --tegaki-progress says; a Web Animations animation on the engine\'s own container runs the property from 0 to 1, so the browser, not Tegaki, keeps the clock.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'time css', '--tegaki-progress', 'engine.element'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
