// pts example: Offscreen Render
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Offscreen Render',
  summary:
    'Hundreds of circles are drawn once onto an offscreen canvas, and every frame copies that image to the screen and adds one live ring.',
  section: 'Space',
  tags: ['CanvasSpace.setup offscreen', 'form.useOffscreen', 'form.renderOffscreen'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md', 'repo/src/Canvas.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
