// Great-circle arcs in a PolylineCollection that grow and drain
import { Cartesian3, CesiumWidget, Color, Material, PolylineCollection, Ellipsoid, Cartographic, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { hue } from '../../shared/b-view.ts';

const hubs: [number, number][] = [[24.9, 60.2], [-74, 40.7], [139.7, 35.7], [151.2, -33.9], [18.4, -33.9], [-46.6, -23.5], [77.2, 28.6]];

/** A point `f` of the way along the great circle a→b, lifted by `lift` metres at the middle. */
function along(a: Cartesian3, b: Cartesian3, f: number, lift: number): Cartesian3 {
  const mid = Cartesian3.lerp(a, b, f, new Cartesian3());
  const surface = Ellipsoid.WGS84.scaleToGeodeticSurface(mid, new Cartesian3())!;
  const c = Cartographic.fromCartesian(surface);
  return Cartesian3.fromRadians(c.longitude, c.latitude, Math.sin(f * Math.PI) * lift);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(60, 20, 2.4e7) });

  const lines = widget.scene.primitives.add(new PolylineCollection());
  const links = hubs.map((_, i) => {
    const from = Cartesian3.fromDegrees(...hubs[i]!);
    const to = Cartesian3.fromDegrees(...hubs[(i + 2) % hubs.length]!);
    const color = Color.fromHsl(i / hubs.length, 0.9, 0.6);
    const line = lines.add({
      positions: [from, to],
      width: 3,
      // Material.fromType('Color') is the plain-colour polyline material.
      material: Material.fromType('Color', { color }),
    });
    return { from, to, line };
  });

  let lift = 2.5e6;
  const steps = 40;
  stage.loop((dt, t) => {
    widget.camera.rotateRight(dt * 0.1);
    links.forEach(({ from, to, line }, i) => {
      // A 6 s cycle per arc, offset by index: grow for 2 s, hold for 2, then the tail catches up.
      const p = ((t + i * 0.9) % 6) / 2;
      const head = Math.min(1, p);
      const tail = Math.max(0, p - 2);
      const pts: Cartesian3[] = [];
      for (let k = 0; k <= steps; k++) pts.push(along(from, to, tail + (head - tail) * (k / steps), lift));
      line.positions = pts;
      line.width = 2 + 2 * Math.sin(CesiumMath.TWO_PI * (t / 6));
    });
  });

  if (stage.bar) slider(stage.bar, 'Arc height (km)', [0, 6000, 250], lift / 1000, (v) => (lift = v * 1000));
  return () => stage.dispose();
};

export default mount;
