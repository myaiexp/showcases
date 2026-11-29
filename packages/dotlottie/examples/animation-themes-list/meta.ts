// dotlottie example: Themes scoped to an animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Themes scoped to an animation",
  summary:
    "An animation entry in the manifest can list the theme ids that suit it (themes) and one to apply on load (initialTheme). This file ships two themes for a two-colour animation; the player opens in the initial one, and activeThemeId follows setTheme().",
  section: "dotLottie files",
  tags: ['manifest', 'themes', 'initialTheme', 'activeThemeId', 'setTheme'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
