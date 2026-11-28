// IntersectionTests.rayEllipsoid: scanning rays hit the Earth or miss
import { Cartesian3, CesiumWidget, Color, Ellipsoid, IntersectionTests, Matrix3, PointPrimitiveCollection, Quaternion, Ray } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { lookAt } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 0, lat: 10, range: 2.8e7, pitch: -40 });
  const hud = overlay(stage);
  const draw = lines(widget.scene);
  const hits = widget.scene.primitives.add(new PointPrimitiveCollection());

  const count = 14;
  const rays = Array.from({ length: count }, () => draw.add([Cartesian3.ZERO, Cartesian3.ZERO], Color.LIME, 2));
  const spots = Array.from({ length: count }, () => hits.add({ position: Cartesian3.ZERO, color: Color.YELLOW, pixelSize: 8, show: false }));
  const orbit = 1.4e7;
  let cone = 0.3;

  stage.loop((_dt, t) => {
    // The satellite circles the equator; its rays fan around the nadir direction on a cone of half-angle `cone`.
    const a = t * 0.3;
    const origin = new Cartesian3(Math.cos(a) * orbit, Math.sin(a) * orbit, 0);
    const nadir = Cartesian3.normalize(Cartesian3.negate(origin, new Cartesian3()), new Cartesian3());
    const side = Cartesian3.normalize(Cartesian3.cross(nadir, Cartesian3.UNIT_Z, new Cartesian3()), new Cartesian3());
    let hitCount = 0;
    rays.forEach((line, i) => {
      const turn = (i / count) * Math.PI * 2 + t;
      // Tilt the nadir by `cone` towards a direction that rotates around it.
      const tiltAxis = Cartesian3.add(Cartesian3.multiplyByScalar(side, Math.cos(turn), new Cartesian3()), Cartesian3.multiplyByScalar(Cartesian3.UNIT_Z, Math.sin(turn), new Cartesian3()), new Cartesian3());
      const axis = Cartesian3.cross(nadir, tiltAxis, new Cartesian3());
      const dir = Matrix3.multiplyByVector(Matrix3.fromQuaternion(Quaternion.fromAxisAngle(axis, cone * (1 + 0.5 * Math.sin(i)))), nadir, new Cartesian3());
      const ray = new Ray(origin, dir);
      // An Interval of distances along the ray where it is inside the ellipsoid, or undefined for a miss.
      const hit = IntersectionTests.rayEllipsoid(ray, Ellipsoid.WGS84);
      if (hit) hitCount++;
      const end = Ray.getPoint(ray, hit ? hit.start : 2.4e7, new Cartesian3());
      line.positions = [origin, end];
      line.material.uniforms.color = hit ? Color.LIME : Color.RED;
      spots[i]!.show = !!hit;
      if (hit) spots[i]!.position = end;
    });
    hud.text(`rayEllipsoid: ${hitCount} of ${count} rays hit`);
  });

  if (stage.bar) slider(stage.bar, 'Cone half-angle (rad)', [0.05, 1, 0.05], cone, (v) => (cone = v));
  return () => stage.dispose();
};

export default mount;
