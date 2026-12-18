// paper-js example: Pointer creature
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer creature',
  summary:
    'A Tool reports the mouse in onMouseMove; every frame the head eases toward it and each spine point is pulled to a fixed distance behind the one before. Legs hang off getPointAt and getNormalAt along the smoothed spine, which tapers through a stroke profile.',
  section: 'Highlights',
  tags: ['Tool', 'onMouseMove', 'onFrame', 'getPointAt', 'getNormalAt', 'normalize', 'strokeProfile'],
  docs: [
    'repo/content/07-Tutorials/04-Interaction/03-Working with Mouse Vectors/tutorial.txt',
    'repo/content/07-Tutorials/02-Geometry/04-Vector Geometry/tutorial.txt',
    'repo/content/07-Tutorials/07-Animation/01-Creating Animations/tutorial.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/StrokeProfileStop/class.txt',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
