// dotlottie example: Themes that animate their colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Themes that animate their colours',
  summary:
    'A theme rule can carry `keyframes` instead of a `value`. The three animated_* themes in the file tween `bg_color` over the animation\'s 90 frames, so the colour moves while the check draws itself.',
  section: 'Themes',
  tags: ['setTheme', 'keyframes', 'Color rule', 'animated_light'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
