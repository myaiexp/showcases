// aframe example: Guide: tweaking the lighting with a-light
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Guide: tweaking the lighting with a-light',
  summary:
    'With no lights in the markup A-Frame adds default ambient and directional lights; adding an ambient and a point a-light replaces them. Toggle the guide\'s lights on a box, a sphere and a ground; A-Frame does not restore the defaults by itself, so switching off asks its light system for them.',
  section: 'Guides',
  tags: ['a-light', 'ambient', 'point', 'intensity', 'default lights'],
  docs: ['repo/docs/guides/building-a-basic-scene.md', 'repo/docs/components/light.md', 'repo/docs/primitives/a-light.md'],
  provenance: 'pure',
  added: '2026-11-15',
});
