// tegaki example: Time Attribute and a Slider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Time Attribute and a Slider',
  summary:
    'A numeric time attribute puts the element in controlled mode; a slider rewrites the attribute with setAttribute(\'time\', value), and the element\'s onChangeTimeline property sizes the slider to the real duration.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'time', 'setAttribute', 'onChangeTimeline'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
