// party-js example: randomSpin speed and axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'randomSpin speed and axis',
  summary:
    'Spinning strips whose angular velocity comes from randomSpin(min, max, axis). Sliders set the speed range in degrees per second and a select picks a random axis or x, y or z.',
  section: 'Samplers and randomness',
  tags: ['randomSpin', 'particleInit.angularVelocity', 'randomOrientation'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/vec3.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
