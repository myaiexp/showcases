// dotlottie example: Build a multi-animation .lottie
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Build a multi-animation .lottie",
  summary:
    "Packs three Lottie JSON animations into one .lottie archive in the page: a manifest.json whose animations[] lists them, and a/<id>.json for each. The player loads the archive and manifest.animations reads the ids back.",
  section: "Multi-animation",
  tags: ['manifest', 'animations', 'zipDotLottie', 'ArrayBuffer'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
