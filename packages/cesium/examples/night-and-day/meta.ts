// cesium example: Day, night and the sun
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day, night and the sun',
  summary:
    'An hour of simulated time per second: the clock moves the sun, the globe is lit from it, and the night side’s imagery fades with nightAlpha.',
  section: 'Highlights',
  tags: ['Globe.enableLighting', 'dynamicAtmosphereLightingFromSun', 'Clock.multiplier', 'ImageryLayer.nightAlpha'],
  docs: [
    'repo/packages/engine/Source/Scene/Globe.js',
    'repo/packages/core/Source/Clock.js',
    'repo/packages/engine/Source/Scene/ImageryLayer.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/Documentation/OfflineGuide/README.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
