// pts example: Path Boolean Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path Boolean Grid',
  summary:
    'A star behind a circle go through unite, intersect, exclude, minusFront, minusBack and divide in six cells at once, each result drawn with form.compound. The shapes drift so the overlap keeps changing.',
  section: 'Path',
  tags: ['Path.unite', 'Path.intersect', 'Path.exclude', 'Path.minusFront', 'Path.minusBack', 'Path.divide', 'CanvasForm.compound'],
  docs: ['repo/docs.md', 'repo/src/_path.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
