// g2 example: A fisheye lens over a dense scatter plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A fisheye lens over a dense scatter plot',
  summary:
    'Thousands of Olympic athletes by height and weight. The fisheye interaction moves the focus of a fisheye coordinate transform to the pointer; the full view sets its distortion.',
  section: 'Interaction',
  tags: ['fisheye', 'distortionX', 'distortionY', 'coordinate.transform'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/fisheye.en.md',
    'repo/site/docs/manual/core/coordinate/fisheye.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
