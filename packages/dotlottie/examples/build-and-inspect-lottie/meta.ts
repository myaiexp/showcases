// dotlottie example: Build a .lottie and inspect it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Build a .lottie and inspect it",
  summary:
    "Tick which animations go into a new archive: the page zips a manifest.json and the matching a/<id>.json files, loads the bytes, and prints what dotLottie.manifest reports back, which should be exactly the manifest it wrote.",
  section: "dotLottie files",
  tags: ['manifest', 'animations', 'activeAnimationId', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
