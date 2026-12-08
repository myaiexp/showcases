// pts example: Form Context
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Form Context',
  summary:
    'form.ctx is the raw canvas context. Here it clips a circle, adds a glow with shadowBlur and restores, while form draws sliding stripes inside the clip.',
  section: 'Space',
  tags: ['form.ctx', 'CanvasRenderingContext2D.clip', 'form.line'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
