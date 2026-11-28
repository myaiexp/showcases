// ClassificationPrimitive tints terrain inside closed volumes
import {
  Cartesian3,
  CesiumWidget,
  ClassificationPrimitive,
  ClassificationType,
  Color,
  ColorGeometryInstanceAttribute,
  EllipsoidGeometry,
  GeometryInstance,
  Matrix4,
  PerInstanceColorAppearance,
  ShowGeometryInstanceAttribute,
  Transforms,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';
import { drift, lookAt } from '../../shared/b-view.ts';
import { colourByHeight, hillHeight, hillTerrain } from '../../shared/b-terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: hillTerrain(), creditContainer: stage.credits }),
  );
  colourByHeight(widget.scene);
  lookAt(widget, { lon: 0, lat: 0, height: 500, range: 12000, pitch: -40 });

  // Each volume is a closed ellipsoid centred on the ground; the terrain inside it is what gets coloured.
  // All instances of one ClassificationPrimitive must share a colour, so two primitives give two colours.
  const n = 6;
  const volume = (i: number, color: Color) => {
    const lon = (i - (n - 1) / 2) * 0.016;
    const lat = Math.sin(i * 1.2) * 0.02;
    const origin = Cartesian3.fromDegrees(lon, lat, hillHeight(lon, lat));
    return new GeometryInstance({
      geometry: new EllipsoidGeometry({ radii: new Cartesian3(900, 900, 600), vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT }),
      modelMatrix: Transforms.eastNorthUpToFixedFrame(origin, undefined, new Matrix4()),
      attributes: { color: ColorGeometryInstanceAttribute.fromColor(color), show: new ShowGeometryInstanceAttribute(true) },
      id: `vol-${i}`,
    });
  };
  const group = (parity: number, color: Color) =>
    widget.scene.primitives.add(
      new ClassificationPrimitive({
        geometryInstances: Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === parity).map((i) => volume(i, color)),
        classificationType: ClassificationType.TERRAIN,
      }),
    );
  const groups = [group(0, Color.ORANGERED.withAlpha(0.6)), group(1, Color.CYAN.withAlpha(0.6))];

  // A wave of `show` flags runs along the row; classification volumes can be switched per instance.
  let wave = true;
  stage.loop((_dt, t) => {
    for (let i = 0; i < n; i++) {
      const g = groups[i % 2]!;
      if (!g.ready) continue;
      g.getGeometryInstanceAttributes(`vol-${i}`).show = ShowGeometryInstanceAttribute.toValue(!wave || Math.sin(t * 2 - i * 0.9) > -0.3);
    }
  });
  drift(stage, widget, 0.1);

  if (stage.bar) toggle(stage.bar, 'Wave of show flags', true, (v) => (wave = v));
  return () => stage.dispose();
};

export default mount;
