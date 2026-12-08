// quickdraw example: Follow Bounds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Follow Bounds',
  summary:
    'followBounds takes the page bounds of one shape and glides the camera to fill the view with it. A tour steps through every shape of a sample board and finishes with fitContent, with the animation switchable.',
  section: 'Headless & custom UI',
  tags: ['followBounds', 'fitContent', 'pageBounds', 'contentBounds'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
