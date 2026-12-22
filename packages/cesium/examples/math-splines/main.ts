// Linear, Catmull-Rom and Hermite splines through the same five control points
import { Cartesian3, CatmullRomSpline, CesiumWidget, Color, HermiteSpline, LinearSpline, PointPrimitiveCollection } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { lookAt } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 5, lat: 45, range: 7e6, pitch: -90 });

  // Five control points (lon, lat, height) and the times, in seconds, the spline reaches each one.
  const points = Cartesian3.fromDegreesArrayHeights([-8, 38, 2e5, -2, 50, 6e5, 6, 40, 3e5, 14, 52, 6e5, 22, 42, 2e5]);
  const times = [0, 1, 2, 3, 4];
  const splines = [
    { name: 'LinearSpline', spline: new LinearSpline({ times, points }), color: Color.ORANGE },
    { name: 'CatmullRomSpline', spline: new CatmullRomSpline({ times, points }), color: Color.CYAN },
    // A natural cubic Hermite spline works out its own tangents from the points.
    { name: 'HermiteSpline', spline: HermiteSpline.createNaturalCubic({ times, points }), color: Color.LIME },
  ];

  const draw = lines(widget.scene);
  const traces = splines.map(({ spline, color }) =>
    draw.add(Array.from({ length: 81 }, (_, i) => spline.evaluate((i / 80) * 4) as Cartesian3), color, 3),
  );
  const dots = widget.scene.primitives.add(new PointPrimitiveCollection());
  const markers = splines.map(({ color }) => dots.add({ color, pixelSize: 11, outlineColor: Color.WHITE, outlineWidth: 1, position: Cartesian3.ZERO }));
  points.forEach((p) => dots.add({ position: p, color: Color.WHITE, pixelSize: 6 }));

  stage.loop((_dt, t) => {
    const time = (t * 0.6) % 4;
    markers.forEach((m, i) => (m.position = splines[i]!.spline.evaluate(time) as Cartesian3));
  });

  if (stage.bar) splines.forEach(({ name, color }, i) => toggle(stage.bar!, `${name} (${color.toCssColorString()})`, true, (v) => {
    traces[i]!.show = v;
    markers[i]!.show = v;
  }));
  return () => stage.dispose();
};

export default mount;
