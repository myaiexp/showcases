// Rectangle intersection, union and bounds, drawn as outlines
import { Cartesian3, CesiumWidget, Color, PointPrimitiveCollection, Rectangle } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { lookAt } from '../../shared/b-view.ts';

/** The rectangle's edge as a closed ring of points on its four sides, 5,000 m above the surface. */
function ring(rect: Rectangle): Cartesian3[] {
  const corners = [
    [rect.west, rect.south],
    [rect.east, rect.south],
    [rect.east, rect.north],
    [rect.west, rect.north],
    [rect.west, rect.south],
  ] as const;
  const out: Cartesian3[] = [];
  for (let side = 0; side < 4; side++) {
    const [lon0, lat0] = corners[side]!;
    const [lon1, lat1] = corners[side + 1]!;
    for (let i = 0; i < 20; i++) out.push(Cartesian3.fromRadians(lon0 + ((lon1 - lon0) * i) / 20, lat0 + ((lat1 - lat0) * i) / 20, 5000));
  }
  return [...out, out[0]!];
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 12, lat: 38, range: 1.1e7, pitch: -70 });
  const hud = overlay(stage);
  const draw = lines(widget.scene);

  const fixed = Rectangle.fromDegrees(-5, 38, 20, 55);
  draw.add(ring(fixed), Color.CYAN, 3);
  const moving = draw.add(ring(fixed), Color.ORANGE, 3);
  const overlap = draw.add(ring(fixed), Color.LIME, 7);
  const hull = draw.add(ring(fixed), Color.WHITE, 2);
  // Four scattered points and the smallest rectangle around them: Rectangle.fromCartesianArray.
  const cloud = [Cartesian3.fromDegrees(12, 20), Cartesian3.fromDegrees(34, 26), Cartesian3.fromDegrees(20, 8), Cartesian3.fromDegrees(28, 33)];
  const dots = widget.scene.primitives.add(new PointPrimitiveCollection());
  cloud.forEach((position) => dots.add({ position, color: Color.WHITE, pixelSize: 7 }));
  draw.add(ring(Rectangle.fromCartesianArray(cloud)), Color.MAGENTA, 3);

  let size = 1;
  stage.loop((_dt, t) => {
    const w = 18 * size;
    const h = 11 * size;
    const lon = 22 + 22 * Math.sin(t * 0.5);
    const lat = 46 + 10 * Math.cos(t * 0.7);
    const r = Rectangle.fromDegrees(lon - w / 2, lat - h / 2, lon + w / 2, lat + h / 2);
    const both = Rectangle.intersection(fixed, r);
    moving.positions = ring(r);
    overlap.show = !!both;
    if (both) overlap.positions = ring(both);
    hull.positions = ring(Rectangle.union(fixed, r));
    hud.text(both ? `intersection ${(both.width * 57.3).toFixed(1)} x ${(both.height * 57.3).toFixed(1)} deg` : 'intersection undefined');
  });

  if (stage.bar) slider(stage.bar, 'Size of the moving rectangle', [0.3, 2, 0.1], size, (v) => (size = v));
  return () => stage.dispose();
};

export default mount;
