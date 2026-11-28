// g2 example: fisheye: magnify around a focus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "fisheye: magnify around a focus",
  summary:
    'Countries as bubbles with a fisheye transform that magnifies the area around a focus point. focusX, focusY and the distortion sliders move and strengthen the lens.',
  section: "Coordinate",
  tags: ['coordinate', 'fisheye', 'focusX', 'focusY', 'distortionX', 'distortionY'],
  docs: [
    'repo/site/docs/manual/core/coordinate/fisheye.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
