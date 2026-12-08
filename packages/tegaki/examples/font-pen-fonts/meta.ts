// tegaki example: Single-Line Pen Fonts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Single-Line Pen Fonts',
  summary:
    'Hershey Script and EMS Allure are single-line plotter fonts whose strokes go into the bundle as they are, so each letter is one pen line; engine.strokes counts the strokes of each against the outline-derived Caveat.',
  section: 'Fonts',
  tags: ['hershey-script', 'ems-allure', 'single-line fonts', 'engine.strokes'],
  docs: [
    'repo/packages/website/src/content/docs/guides/generating.mdx',
    'repo/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
