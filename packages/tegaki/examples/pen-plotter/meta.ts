// tegaki example: Pen Plotter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pen Plotter',
  summary:
    'EMS Allure, a single-line font, drawn the way a pen plotter would: a timing plugin gives every stroke one steady speed and adds the time the pen takes to travel to the next one, an underlay draws the pen-up moves as dotted lines, and an overlay moves a gantry and pen holder that lifts between strokes.',
  section: 'Highlights',
  tags: ['timing', 'underlay', 'overlay', 'bounds', 'frame.strokes', 'StrokePath.pointAt', 'strokeEasing', 'pressure', 'tegaki/fonts/ems-allure'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/generating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
