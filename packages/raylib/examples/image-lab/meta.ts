// raylib example: Image lab
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image lab',
  summary: 'A landscape painted in code with the Image* drawing calls, then run through grayscale, contrast, tint, Gaussian blur, dithering, flips, rotation and convolution kernels, with a draggable before/after split.',
  section: 'Textures',
  tags: ['ImageColorGrayscale', 'ImageBlurGaussian', 'ImageDither', 'ImageRotate', 'ImageKernelConvolution', 'ImageDrawCircleGradient'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
