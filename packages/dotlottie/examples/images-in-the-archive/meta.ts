// dotlottie example: Pack an image into the archive
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pack an image into the archive",
  summary:
    "The structure page lists an i/ folder for image assets. A PNG painted in code is stored as i/badge.png in a .lottie built in the page, and the animation's asset names it with an empty path and the file name: the player finds it in the archive on its own, so the left player needs no assetResolver (the right one has one, for comparison).",
  section: "dotLottie files",
  tags: ['assetResolver', 'zipDotLottie', 'manifest'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/docs/assets.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
