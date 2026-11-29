// dotlottie example: Gradient rule: colour stops by offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gradient rule: colour stops by offset',
  summary:
    'A Gradient rule lists stops as { color, offset }. The slot was declared with two stops and the rule swaps in as many as it likes; each colour must carry four numbers (RGBA) or the player refuses the theme.',
  section: 'Themes',
  tags: ['setThemeData', 'Gradient rule', 'ThemeGradientStop'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
