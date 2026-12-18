// quickdraw example: Sketching Hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sketching Hand',
  summary:
    'A scripted pointer picks up the real geo, arrow, pen, highlighter and laser tools and sketches a three-step flow, labels and bends included. Every mark goes through the same input handlers a mouse or stylus would.',
  section: 'Highlights',
  tags: ['createQuickdraw', 'setTool', 'setGeoKind', 'setStyle', 'store.update', 'laser'],
  docs: [
    'repo/apps/docs/content/core.mdx',
    'repo/apps/docs/content/headless.mdx',
    'repo/packages/core/README.md',
    'repo/packages/core/src/editor.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
