// Ellipses and a polygon draped over terrain by a GroundPrimitive
import {
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  EllipseGeometry,
  GeometryInstance,
  GroundPrimitive,
  PerInstanceColorAppearance,
  PolygonGeometry,
  PolygonHierarchy,
  Math as CesiumMath,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, hue, lookAt } from '../../shared/b-view.ts';
import { colourByHeight, hillTerrain } from '../../shared/b-terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: hillTerrain(), creditContainer: stage.credits }),
  );
  colourByHeight(widget.scene);
  widget.scene.globe.enableLighting = false;
  lookAt(widget, { lon: 0, lat: 0, height: 500, range: 14000, pitch: -42 });

  // Shapes are built from ordinary geometries; GroundPrimitive drapes them over the terrain surface.
  const ids = ['a', 'b', 'c', 'd'];
  const ellipse = (i: number, lon: number, lat: number, rotation: number) =>
    new GeometryInstance({
      geometry: new EllipseGeometry({
        center: Cartesian3.fromDegrees(lon, lat),
        semiMajorAxis: 2600,
        semiMinorAxis: 1300,
        rotation: CesiumMath.toRadians(rotation),
      }),
      attributes: { color: ColorGeometryInstanceAttribute.fromColor(hue(i, 4, 0.8, 0.55, 0.7)) },
      id: ids[i],
    });
  const triangle = new GeometryInstance({
    geometry: new PolygonGeometry({
      polygonHierarchy: new PolygonHierarchy(Cartesian3.fromDegreesArray([-0.02, 0.05, 0.04, 0.05, 0.01, 0.1])),
    }),
    attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.GOLD.withAlpha(0.7)) },
    id: ids[3],
  });
  const ground = widget.scene.primitives.add(
    new GroundPrimitive({
      geometryInstances: [ellipse(0, -0.03, -0.03, 30), ellipse(1, 0.03, -0.01, 120), ellipse(2, -0.04, 0.03, 80), triangle],
      appearance: new PerInstanceColorAppearance({ flat: true }),
    }),
  );

  // Instance colours stay editable after the build; here each shape pulses in turn.
  let alpha = 0.7;
  stage.loop((_dt, t) => {
    if (!ground.ready) return;
    ids.forEach((id, i) => {
      const a = alpha * (0.55 + 0.45 * Math.sin(t * 2 + i * 1.5));
      ground.getGeometryInstanceAttributes(id).color = ColorGeometryInstanceAttribute.toValue(
        (i === 3 ? Color.GOLD : hue(i, 4, 0.8, 0.55)).withAlpha(a),
      );
    });
  });
  drift(stage, widget, 0.1);

  if (stage.bar) slider(stage.bar, 'Opacity', [0.1, 1, 0.05], alpha, (v) => (alpha = v));
  return () => stage.dispose();
};

export default mount;
