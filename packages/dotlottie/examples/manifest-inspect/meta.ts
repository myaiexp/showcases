// dotlottie example: Inspect the manifest
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inspect the manifest",
  summary:
    "After load, DotLottie.manifest holds the parsed manifest.json of the .lottie: its version, generator, animations, themes and state machines. This is a dotLottie 2.0 file; the readout prints the object and the structure page\'s fields.",
  section: "dotLottie files",
  tags: ['manifest', 'version', 'generator', 'animations', 'themes', 'stateMachines'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
