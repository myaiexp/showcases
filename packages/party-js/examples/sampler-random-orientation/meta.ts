// party-js example: randomOrientation with and without an axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'randomOrientation with and without an axis',
  summary:
    'Strips with no spin keep the orientation they spawn with. randomOrientation() tilts them in 3D, so many look narrow and dark; randomOrientation() around the z axis only rotates them within the screen.',
  section: 'Samplers and randomness',
  tags: ['randomOrientation', 'emitFrom', 'particleInit.orientation'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/quat.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
