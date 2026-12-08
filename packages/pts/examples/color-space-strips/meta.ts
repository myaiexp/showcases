// pts example: Color Space Strips
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Space Strips',
  summary:
    'The same dark-to-light sweep drawn as strips in HSL, HSB, Lab, LCH, Oklab and Oklch, each colour made with its Color constructor and converted with toMode(\'rgb\', true). The even steps of Oklab and Oklch stand out.',
  section: 'Color',
  tags: ['Color.hsl', 'Color.hsb', 'Color.lab', 'Color.lch', 'Color.oklab', 'Color.oklch', 'Color.toMode'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
