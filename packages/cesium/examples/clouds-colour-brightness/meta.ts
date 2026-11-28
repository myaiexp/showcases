// cesium example: Cloud colour and brightness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud colour and brightness',
  summary:
    'Five CumulusClouds tinted with color from white to sunset orange to violet, each with a brightness that pulses at its own phase.',
  section: 'Clouds',
  tags: ['CumulusCloud.color', 'CumulusCloud.brightness', 'CloudCollection'],
  docs: [
    'repo/packages/engine/Source/Scene/CloudCollection.js',
    'repo/packages/engine/Source/Scene/CumulusCloud.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
