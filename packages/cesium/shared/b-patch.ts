// A rectangle of ground drawn with a Fabric material
import {
  EllipsoidSurfaceAppearance,
  GeometryInstance,
  type Material,
  Primitive,
  Rectangle,
  RectangleGeometry,
  type Scene,
} from 'cesium';

/** A west/south/east/north patch in degrees, shaded by `material` (the thing each example is about). */
export function patch(scene: Scene, material: Material, [w, s, e, n]: readonly [number, number, number, number], height = 0): Primitive {
  return scene.primitives.add(
    new Primitive({
      geometryInstances: new GeometryInstance({
        geometry: new RectangleGeometry({
          rectangle: Rectangle.fromDegrees(w, s, e, n),
          height,
          vertexFormat: EllipsoidSurfaceAppearance.VERTEX_FORMAT,
        }),
      }),
      appearance: new EllipsoidSurfaceAppearance({ material, aboveGround: false }),
    }),
  );
}

/** Four patches in a row, each 0.01 degrees wide with a gap of 0.002, centred on longitude 0. */
export function row(i: number, count = 4): [number, number, number, number] {
  const x = (i - (count - 1) / 2) * 0.012;
  return [x - 0.005, -0.005, x + 0.005, 0.005];
}
