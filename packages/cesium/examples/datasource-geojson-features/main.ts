// GeoJsonDataSource.load of an inline FeatureCollection: points
import { Cartesian3, CesiumWidget, Color, ColorMaterialProperty, ConstantProperty, GeoJsonDataSource, HeadingPitchRange } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const square = (lon: number, lat: number, d: number): number[][][] => [[[lon - d, lat - d], [lon + d, lat - d], [lon + d, lat + d], [lon - d, lat + d], [lon - d, lat - d]]];

const data = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { name: 'Tower A', height: 600000, color: '#e76f51' }, geometry: { type: 'Polygon', coordinates: square(8, 46, 1.2) } },
    { type: 'Feature', properties: { name: 'Tower B', height: 300000, color: '#2a9d8f' }, geometry: { type: 'Polygon', coordinates: square(12, 47, 1.5) } },
    { type: 'Feature', properties: { name: 'Tower C', height: 900000, color: '#e9c46a' }, geometry: { type: 'Polygon', coordinates: square(10.5, 44, 0.9) } },
    { type: 'Feature', properties: { name: 'Route' }, geometry: { type: 'LineString', coordinates: [[4, 43], [9, 45.5], [14, 44.5], [18, 47]] } },
    { type: 'Feature', properties: { name: 'Station', 'marker-color': '#ff3b30' }, geometry: { type: 'Point', coordinates: [10, 48.5] } },
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true, scene3DOnly: true }));
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(11, 46), new HeadingPitchRange(0, -0.8, stage.preview ? 2.4e6 : 2e6));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.12));
  let loaded: GeoJsonDataSource | undefined;
  // Options set the defaults; the feature's own properties arrive on entity.properties for per-feature styling.
  const load = (clampToGround: boolean): void => {
    void GeoJsonDataSource.load(data, { stroke: Color.WHITE, strokeWidth: 3, fill: Color.GRAY.withAlpha(0.6), markerSize: 40, clampToGround }).then((ds) => {
      if (stage.disposed) return;
      if (loaded) widget.dataSources.remove(loaded);
      loaded = ds;
      for (const e of ds.entities.values) {
        const color = e.properties?.color?.getValue();
        if (e.polygon && color) {
          e.polygon.material = new ColorMaterialProperty(Color.fromCssColorString(color).withAlpha(0.8));
          e.polygon.extrudedHeight = new ConstantProperty(e.properties?.height?.getValue());
        }
      }
      widget.dataSources.add(ds); // after styling
    });
  };
  load(false);
  if (stage.bar) select(stage.bar, 'Ground', ['floating', 'clamped'] as const, 'floating', (v) => load(v === 'clamped'));
  return () => stage.dispose();
};

export default mount;
