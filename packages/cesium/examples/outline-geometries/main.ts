// Solid geometries and their wireframes as two Primitives
import {
  BoxGeometry,
  BoxOutlineGeometry,
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  CylinderGeometry,
  CylinderOutlineGeometry,
  EllipsoidGeometry,
  EllipsoidOutlineGeometry,
  GeometryInstance,
  Matrix4,
  PerInstanceColorAppearance,
  Primitive,
  Transforms,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 200, range: 4200, pitch: -25 });

  const vertexFormat = PerInstanceColorAppearance.VERTEX_FORMAT;
  const dims = new Cartesian3(400, 400, 400);
  const place = (east: number) =>
    Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(east / 111320, 0, 220), undefined, new Matrix4());
  const colors = [Color.CORNFLOWERBLUE, Color.ORANGE, Color.LIMEGREEN];

  // Each solid geometry has a matching *OutlineGeometry with the same options (no vertex format).
  const solids = [
    BoxGeometry.fromDimensions({ dimensions: dims, vertexFormat }),
    new CylinderGeometry({ length: 450, topRadius: 120, bottomRadius: 260, vertexFormat }),
    new EllipsoidGeometry({ radii: new Cartesian3(250, 250, 330), vertexFormat }),
  ];
  const lines = [
    BoxOutlineGeometry.fromDimensions({ dimensions: dims }),
    new CylinderOutlineGeometry({ length: 450, topRadius: 120, bottomRadius: 260, numberOfVerticalLines: 12 }),
    new EllipsoidOutlineGeometry({ radii: new Cartesian3(250, 250, 330), stackPartitions: 12, slicePartitions: 16 }),
  ];
  const xs = [-900, 0, 900];
  const instance = (geometry: ConstructorParameters<typeof GeometryInstance>[0]['geometry'], i: number, alpha: number) =>
    new GeometryInstance({
      geometry,
      modelMatrix: place(xs[i]!),
      attributes: { color: ColorGeometryInstanceAttribute.fromColor(colors[i]!.withAlpha(alpha)) },
    });

  const filled = widget.scene.primitives.add(
    new Primitive({
      geometryInstances: solids.map((g, i) => instance(g, i, 0.5)),
      appearance: new PerInstanceColorAppearance({ closed: true }),
    }),
  );
  // Lines are drawn flat (no lighting) and opaque.
  const wire = widget.scene.primitives.add(
    new Primitive({
      geometryInstances: lines.map((g, i) => instance(g, i, 1)),
      appearance: new PerInstanceColorAppearance({ flat: true, translucent: false }),
    }),
  );
  drift(stage, widget, 0.3);

  if (stage.bar) {
    toggle(stage.bar, 'Solid', true, (v) => (filled.show = v));
    toggle(stage.bar, 'Outline', true, (v) => (wire.show = v));
  }
  return () => stage.dispose();
};

export default mount;
