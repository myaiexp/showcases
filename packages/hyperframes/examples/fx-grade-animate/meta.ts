// hyperframes example: Animating a grade
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animating a grade',
  summary:
    'A pixelated meadow resolves into focus, then blooms and brightens into a flash and settles. GSAP tweens the exposed --hf-color-grading-pixelate, -bloom and -exposure custom properties on the image, which the paused timeline can seek like any other property.',
  section: 'Effects',
  tags: ['--hf-color-grading-pixelate', '--hf-color-grading-bloom', '--hf-color-grading-exposure', 'gsap.fromTo', 'CSS custom property'],
  docs: [
    'repo/docs/reference/color-grading.mdx',
    'repo/docs/guides/media-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
