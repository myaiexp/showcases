// dotlottie example: Theme carousel from a .lottie file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theme carousel from a .lottie file',
  summary:
    'One .lottie with six themes in t/: three players start on different ones through `themeId` and rotate through the manifest’s list with setTheme(). The animated themes carry keyframes, so their colours shift while the check mark draws.',
  section: 'Highlights',
  tags: ['themeId', 'setTheme', 'resetTheme', 'activeThemeId', 'manifest.themes', 'keyframes'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
