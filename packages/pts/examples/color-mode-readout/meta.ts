// pts example: Color Mode Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Mode Readout',
  summary:
    'One Oklch colour converted to rgb and then to hsl, hsb, lab, lch, luv, xyz, oklab and oklch with toMode(mode, true), with the numbers of every space printed beside the swatch. Sliders change the colour.',
  section: 'Color',
  tags: ['Color.toMode', 'Color.oklch', 'Color.clone'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
