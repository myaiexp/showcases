// paper-js example: Calligraphy ribbon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Calligraphy ribbon',
  summary:
    'A smooth curve through drifting points, stroked with a flat elliptical nib that swells, thins and turns along the path: Path#strokeProfile stops with width, aspect and angle, rebuilt from path.length every frame.',
  section: 'Highlights',
  tags: ['strokeProfile', 'StrokeProfileStop', 'smooth', 'length', 'onFrame'],
  docs: [
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/StrokeProfileStop/class.txt',
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/CHANGELOG.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
