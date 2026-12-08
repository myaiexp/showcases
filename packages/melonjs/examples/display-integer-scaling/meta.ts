// melonjs example: Integer Scaling for Pixel Art
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Integer Scaling for Pixel Art',
  summary:
    'scaleRounding integer rounds the fit factor down so every source pixel covers the same whole number of device pixels, trading black bars for even pixels; fractional fills the box at any factor, which shows as uneven pixel stems on art. Switched live on a 160x90 design.',
  section: 'Display and scaling',
  tags: ['scaleRounding', 'integer', 'fractional', 'scaleMethod', 'antiAlias', 'app.resize', 'app.settings'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-display-and-scaling/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
