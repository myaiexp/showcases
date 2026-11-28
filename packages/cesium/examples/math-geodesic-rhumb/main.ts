// Great circle against rhumb line between the same two cities
import { Cartesian3, Cartographic, CesiumWidget, Color, EllipsoidGeodesic, EllipsoidRhumbLine, PointPrimitiveCollection, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { lookAt } from '../../shared/b-view.ts';

const routes = {
  'Helsinki to Tokyo': [Cartographic.fromDegrees(24.9, 60.2), Cartographic.fromDegrees(139.7, 35.7)],
  'London to Los Angeles': [Cartographic.fromDegrees(-0.1, 51.5), Cartographic.fromDegrees(-118.2, 34.1)],
  'Lima to Auckland': [Cartographic.fromDegrees(-77, -12), Cartographic.fromDegrees(174.8, -36.9)],
} as const;
type Route = keyof typeof routes;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const hud = overlay(stage);
  const draw = lines(widget.scene);
  const markers = widget.scene.primitives.add(new PointPrimitiveCollection());
  const geoDot = markers.add({ color: Color.ORANGE, pixelSize: 10, position: Cartesian3.ZERO });
  const rhumbDot = markers.add({ color: Color.CYAN, pixelSize: 10, position: Cartesian3.ZERO });

  let geodesic!: EllipsoidGeodesic;
  let rhumb!: EllipsoidRhumbLine;
  const choose = (name: Route): void => {
    const [a, b] = routes[name];
    // Both classes take two Cartographic points (radians) and interpolate by fraction of the distance.
    geodesic = new EllipsoidGeodesic(a, b);
    rhumb = new EllipsoidRhumbLine(a, b);
    const trace = (at: (f: number) => Cartographic): Cartesian3[] =>
      Array.from({ length: 61 }, (_, i) => {
        const c = at(i / 60);
        return Cartesian3.fromRadians(c.longitude, c.latitude, 30000);
      });
    draw.clear();
    draw.add(trace((f) => geodesic.interpolateUsingFraction(f)), Color.ORANGE, 3);
    draw.add(trace((f) => rhumb.interpolateUsingFraction(f)), Color.CYAN, 3);
    hud.text(
      `great circle  ${(geodesic.surfaceDistance / 1000).toFixed(0)} km, start heading ${CesiumMath.toDegrees(geodesic.startHeading).toFixed(0)}\n` +
        `rhumb line    ${(rhumb.surfaceDistance / 1000).toFixed(0)} km, constant heading ${CesiumMath.toDegrees(rhumb.heading).toFixed(0)}`,
    );
    const mid = geodesic.interpolateUsingFraction(0.5);
    lookAt(widget, { lon: CesiumMath.toDegrees(mid.longitude), lat: CesiumMath.toDegrees(mid.latitude), range: 2.2e7, pitch: -90 });
  };
  choose('Helsinki to Tokyo');

  stage.loop((_dt, t) => {
    const f = (t % 8) / 8;
    const g = geodesic.interpolateUsingFraction(f);
    const r = rhumb.interpolateUsingFraction(f);
    geoDot.position = Cartesian3.fromRadians(g.longitude, g.latitude, 30000);
    rhumbDot.position = Cartesian3.fromRadians(r.longitude, r.latitude, 30000);
  });
  if (stage.preview) {
    const names = Object.keys(routes) as Route[];
    stage.every(6000, (i) => choose(names[i % names.length]!));
  }

  if (stage.bar) select(stage.bar, 'Route', Object.keys(routes) as Route[], 'Helsinki to Tokyo', choose);
  return () => stage.dispose();
};

export default mount;
