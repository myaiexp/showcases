// dotlottie example: Layer effects: blur, shadow, fill, tint, tritone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer effects: blur, shadow, fill, tint, tritone',
  summary:
    'A layer\'s `ef` list post-processes the finished layer. ThorVG renders Gaussian blur (`ty: 29`), drop shadow (25), fill (21), tint (20) and tritone (23) with the value lists the format defines; the stroke effect (22) is accepted and ignored.',
  section: 'Lottie JSON',
  tags: ['ef', 'effects', 'Gaussian Blur', 'Drop Shadow', 'Tint', 'Tritone', 'Fill'],
  docs: [
    'repo/docs/effects.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
