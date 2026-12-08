// tegaki example: Defer Dots On or Off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Defer Dots On or Off',
  summary:
    'With timing.deferDots true (the default) the strokes a bundle tags as dots, such as Arabic nuqta, are drawn after every body stroke in the word; with false they are drawn in the bundle\'s own order. Two Amiri engines show both.',
  section: 'Shaping and scripts',
  tags: ['timing.deferDots', 'Arabic', 'amiri', 'priority'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
