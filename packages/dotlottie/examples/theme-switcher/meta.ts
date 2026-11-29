// dotlottie example: Switching themes with setTheme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Switching themes with setTheme',
  summary:
    'One .lottie, six themes. `setTheme(id)` swaps the look at runtime and returns whether it worked, `activeThemeId` reads it back, and `resetTheme()` returns to the animation\'s own colours.',
  section: 'Themes',
  tags: ['setTheme', 'activeThemeId', 'resetTheme'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
