// dotlottie example: A rule's value, its keyframes, or both
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A rule\'s value, its keyframes, or both',
  summary:
    'Three players get the same colour slot from three Color rules: a static `value`, `keyframes` with a hold step, and a rule that has both. The spec says keyframes win when both are present, and the third player shows it.',
  section: 'Themes',
  tags: ['setThemeData', 'keyframes', 'value', 'hold'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
