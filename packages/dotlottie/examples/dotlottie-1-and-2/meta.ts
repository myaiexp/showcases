// dotlottie example: dotLottie 1.0 and 2.0 files
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "dotLottie 1.0 and 2.0 files",
  summary:
    "The same player reads both manifest generations. exploding-pigeon is a 1.0 file (animations carry direction, speed and playMode, and a states list); test is a 2.0 file (a bare animations list). The labels show each manifest\'s version.",
  section: "dotLottie files",
  tags: ['manifest', 'version', 'animations'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/why-dotlottie-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
