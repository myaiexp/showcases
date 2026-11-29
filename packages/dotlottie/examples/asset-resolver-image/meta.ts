// dotlottie example: Resolve an image the file does not embed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Resolve an image the file does not embed",
  summary:
    "The animation\'s image asset points at /images/badge.png (e: 0, not embedded). assetResolver is a synchronous callback the player calls with that path; here it returns bytes painted on an OffscreenCanvas before the player is built. Without a resolver the image is a grey placeholder.",
  section: "dotLottie files",
  tags: ['assetResolver', 'AssetResolver', 'data'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/docs/assets.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
