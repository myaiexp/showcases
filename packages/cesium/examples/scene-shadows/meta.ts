// cesium example: Sun shadows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sun shadows',
  summary:
    'CesiumWidget\'s shadows option turns on the scene.shadowMap: towers with ShadowMode.ENABLED cast shadows that swing across the ground as the clock runs, with softShadows and darkness to tune them.',
  section: 'Scene and lighting',
  tags: ['CesiumWidget.shadows', 'ShadowMap', 'ShadowMode', 'softShadows', 'darkness'],
  docs: [
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/engine/Source/Scene/ShadowMap.js',
    'repo/packages/engine/Source/Scene/ShadowMode.js',
    'repo/packages/engine/Source/Scene/Globe.js',
    'repo/packages/core/Source/ClockRange.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
