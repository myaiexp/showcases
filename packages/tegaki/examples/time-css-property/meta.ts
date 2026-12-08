// tegaki example: CSS Time with a Custom Property
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSS Time with a Custom Property',
  summary:
    'With time \'css\' the engine draws whatever the container\'s --tegaki-progress custom property says; element.animate runs that property from 0 to 1, and a toggle and a rate slider drive the animation, not Tegaki.',
  section: 'Time control',
  tags: ['time css', '--tegaki-progress', 'element.animate', 'Web Animations'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
