// Paper Shaders example: minPixelRatio and maxPixelCount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel ratio and pixel budget',
  summary:
    'ShaderMount renders at least minPixelRatio device pixels per CSS pixel (2 by default, for antialiasing on 1x screens) and never more than maxPixelCount in total. The same crisp-edged dot grid at three budgets shows what a small budget costs; setMinPixelRatio() and setMaxPixelCount() resize the canvas live, and the captions read its real size.',
  section: 'ShaderMount',
  tags: ['minPixelRatio', 'maxPixelCount', 'setMinPixelRatio', 'setMaxPixelCount', 'canvasElement', 'dotGridFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shaders/dot-grid.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
