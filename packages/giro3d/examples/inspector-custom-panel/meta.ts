// giro3d example: Inspector custom panel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inspector custom panel',
  summary: 'A Panel subclass adds a Valley light folder to the Inspector, with sliders that drive the map\'s hillshade.',
  section: 'Inspector',
  tags: ['Inspector.addPanel', 'Panel', 'addController', 'MapLightingOptions'],
  docs: ['repo/src/gui/Inspector.ts', 'repo/src/gui/Panel.ts', 'repo/src/entities/MapLightingOptions.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
