// paper-js example: Living pattern
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Living pattern',
  summary:
    'A five-petal flower becomes a PatternDefinition tile with spacing, then fills a circle, a turning star (through a scaled and rotated pattern matrix) and the stroke of a rounded band. Animating the one shared tile animates every copy at once.',
  section: 'Highlights',
  tags: ['PatternDefinition', 'Color', 'pattern', 'Matrix', 'tile', 'spacing'],
  docs: [
    'repo/content/08-Reference/PatternDefinition/class.txt',
    'repo/content/08-Reference/Color/class.txt',
    'repo/content/08-Reference/Matrix/class.txt',
    'repo/CHANGELOG.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
