// dotlottie example: setTransform and getTransform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "setTransform and getTransform",
  summary:
    "setTransform() takes a 3x3 matrix as nine numbers and applies it to the whole animation; getTransform() reads the current one back. Rotation, scale and translation sliders build the matrix, and the readout prints it.",
  section: "Layout and rendering",
  tags: ['setTransform', 'getTransform', 'Transform'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
