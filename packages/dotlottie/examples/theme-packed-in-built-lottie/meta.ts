// dotlottie example: Themes packed into a .lottie built in code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Themes packed into a .lottie built in code',
  summary:
    'A .lottie is a ZIP: the page writes one with `zipDotLottie`, putting each theme at `t/<id>.json` and listing it in the manifest\'s `themes`. The player then offers them to `setTheme` and `themeId` like any file\'s. The manifest\'s `initialTheme` is not applied by 0.83.2, so the constructor passes `themeId`.',
  section: 'Themes',
  tags: ['zipDotLottie', 'manifest', 'themes', 't/', 'themeId'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
