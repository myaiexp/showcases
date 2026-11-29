// dotlottie example: Theme chosen in the constructor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theme chosen in the constructor',
  summary:
    'Three players load the same .lottie with a different `themeId`: dark, sky and light. The theme is applied before the first frame, and `activeThemeId` reports it.',
  section: 'Themes',
  tags: ['themeId', 'activeThemeId', 'multi-themes'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
