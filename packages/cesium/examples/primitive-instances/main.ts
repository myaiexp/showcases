// 144 boxes in one Primitive, recoloured every frame per instance
import {
  Cartesian3,
  CesiumWidget,
  ColorGeometryInstanceAttribute,
  BoxGeometry,
  GeometryInstance,
  Matrix4,
  PerInstanceColorAppearance,
  Primitive,
  Transforms,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 10, lat: 50, range: 5200, pitch: -38, heading: 20 });

  // Every box shares one BoxGeometry; modelMatrix places it, and `attributes.color` is its own colour.
  const n = 12;
  const box = BoxGeometry.fromDimensions({
    dimensions: new Cartesian3(300, 300, 300),
    vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
  });
  const ids: string[] = [];
  const instances: GeometryInstance[] = [];
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const id = `box-${row}-${col}`;
      ids.push(id);
      const origin = Cartesian3.fromDegrees(10 + (col - n / 2) * 0.0055, 50 + (row - n / 2) * 0.0035, 150);
      instances.push(
        new GeometryInstance({
          geometry: box,
          modelMatrix: Transforms.eastNorthUpToFixedFrame(origin, undefined, new Matrix4()),
          attributes: { color: ColorGeometryInstanceAttribute.fromColor(hue(col + row, n * 2)) },
          id,
        }),
      );
    }
  }
  const primitive = widget.scene.primitives.add(
    new Primitive({ geometryInstances: instances, appearance: new PerInstanceColorAppearance({ closed: true }) }),
  );

  // Instance attributes are only reachable once the primitive's geometry is built.
  let speed = 1;
  stage.loop((_dt, t) => {
    if (!primitive.ready) return;
    ids.forEach((id, i) => {
      const attrs = primitive.getGeometryInstanceAttributes(id);
      const col = i % n;
      const row = Math.floor(i / n);
      attrs.color = ColorGeometryInstanceAttribute.toValue(hue(col + row + t * speed * 4, n * 2));
    });
  });
  drift(stage, widget, 0.15);

  if (stage.bar) slider(stage.bar, 'Colour speed', [0, 4, 0.1], 1, (v) => (speed = v));
  return () => stage.dispose();
};

export default mount;
