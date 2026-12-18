// cesium example: Countries raised by size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Countries raised by size',
  summary:
    'World-atlas TopoJSON loaded straight into GeoJsonDataSource, then every country polygon extruded and coloured by its approximate area while the globe turns.',
  section: 'Highlights',
  tags: ['GeoJsonDataSource.load', 'TopoJSON', 'PolygonGraphics.extrudedHeight', 'Rectangle.fromCartesianArray', 'Color.fromHsl'],
  docs: [
    'repo/packages/engine/Source/DataSources/GeoJsonDataSource.js',
    'repo/packages/engine/Source/DataSources/PolygonGraphics.js',
    'repo/packages/engine/Source/DataSources/ConstantProperty.js',
    'repo/packages/engine/Source/DataSources/ColorMaterialProperty.js',
    'repo/packages/engine/Source/DataSources/DataSourceCollection.js',
    'repo/packages/core/Source/Rectangle.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
