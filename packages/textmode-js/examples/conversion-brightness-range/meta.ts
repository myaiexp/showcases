// textmode-js example: Brightness range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brightness range',
  summary:
    'brightnessRange() limits conversion to pixels inside a brightness window. A portrait is drawn over a dotted backdrop, and sliders move the window so you can reveal only the shadows, the mid-tones or the highlights.',
  section: 'Media Conversion',
  tags: ['brightnessRange', 'characters', 'loadImage', 'image'],
  docs: ['repo/docs/media-conversion.md', 'repo/api/textmode.js/namespaces/media/classes/TextmodeSource/methods/brightnessRange.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
