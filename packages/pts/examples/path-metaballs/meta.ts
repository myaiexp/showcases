// pts example: Path Metaballs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path Metaballs',
  summary:
    'Circles orbit and merge into one shape: Path.unite turns the polygons into rings, drawn in one call with form.compound. Switch to Path.exclude, intersect or minusFront to see the same circles combine differently.',
  section: 'Highlights',
  tags: ['Path.unite', 'Path.exclude', 'Path.intersect', 'Path.minusFront', 'CanvasForm.compound', 'Polygon.fromCenter'],
  docs: ['repo/docs.md', 'repo/src/_path.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
