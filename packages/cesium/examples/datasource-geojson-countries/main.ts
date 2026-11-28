// GeoJsonDataSource.load of a TopoJSON topology: countries filled by id
import { Cartesian3, CesiumWidget, Color, ColorMaterialProperty, ConstantProperty, GeoJsonDataSource } from 'cesium';
import countries from 'world-atlas/countries-110m.json';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true, scene3DOnly: true }));
  // scene3DOnly: extruded polygons otherwise build 2D copies of their geometry, which fails for some countries.
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 30, stage.preview ? 2.2e7 : 1.8e7) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.06));

  // The loader takes a TopoJSON object directly; it converts every named object, so pass only 'countries'.
  const topology = { ...(countries as object), objects: { countries: (countries as { objects: { countries: unknown } }).objects.countries } };
  void GeoJsonDataSource.load(topology, {
    stroke: Color.WHITE.withAlpha(0.6),
    strokeWidth: 1,
    fill: Color.fromCssColorString('#2a9d8f').withAlpha(0.5),
  }).then((ds) => {
    if (stage.disposed) return;
    // Style before adding to the widget. Antarctica spans the pole, which extrusion cannot triangulate: drop it.
    for (const entity of [...ds.entities.values]) {
      if (entity.name === 'Antarctica') {
        ds.entities.remove(entity);
        continue;
      }
      if (!entity.polygon) continue;
      const n = [...String(entity.name ?? entity.id)].reduce((a, c) => a + c.charCodeAt(0), 0);
      entity.polygon.material = new ColorMaterialProperty(Color.fromHsl((n % 36) / 36, 0.6, 0.5, 0.75));
      entity.polygon.extrudedHeight = new ConstantProperty(((n * 7919) % 12) * 40000);
    }
    widget.dataSources.add(ds);
    if (stage.bar) toggle(stage.bar, 'show', true, (v) => (ds.show = v));
  });
  return () => stage.dispose();
};

export default mount;
