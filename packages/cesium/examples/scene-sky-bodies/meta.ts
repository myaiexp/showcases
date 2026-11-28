// cesium example: Sun, moon, stars and background
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sun, moon, stars and background',
  summary:
    'Switch the sun, the moon, the star skyBox, the sun bloom, the sky atmosphere and the backgroundColor on and off while the clock turns the Earth under them.',
  section: 'Scene and lighting',
  tags: ['Scene.sun', 'Scene.moon', 'Scene.skyBox', 'Scene.sunBloom', 'Scene.backgroundColor'],
  docs: [
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Scene/Sun.js',
    'repo/packages/engine/Source/Scene/Moon.js',
    'repo/packages/engine/Source/Scene/SkyBox.js',
    'repo/packages/engine/Source/Scene/SkyAtmosphere.js',
    'repo/packages/core/Source/HeadingPitchRange.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
