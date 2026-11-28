// Cartesian3 cross, dot and projection drawn as arrows
import { Cartesian3, CesiumWidget, Color, Matrix4, Quaternion, Matrix3, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 330, pitch: -28, heading: 25 });
  const hud = overlay(stage);
  const draw = lines(widget.scene);

  // Vectors are in metres in the local east-north-up frame; the frame matrix carries them onto the globe.
  const frame = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 0), undefined, new Matrix4());
  const world = (v: Cartesian3): Cartesian3 => Matrix4.multiplyByPoint(frame, v, new Cartesian3());
  const arrow = (v: Cartesian3, color: Color, from = Cartesian3.ZERO) =>
    draw.add([world(from), world(Cartesian3.add(from, v, new Cartesian3()))], color, 6, true);
  const a = arrow(Cartesian3.ZERO, Color.ORANGE);
  const b = arrow(Cartesian3.ZERO, Color.CYAN);
  const cross = arrow(Cartesian3.ZERO, Color.LIME);
  const proj = arrow(Cartesian3.ZERO, Color.MAGENTA);

  let spin = 1;
  stage.loop((_dt, t) => {
    // Vector a turns about the up axis (a Quaternion built from an axis and angle).
    const turn = Matrix3.fromQuaternion(Quaternion.fromAxisAngle(Cartesian3.UNIT_Z, t * 0.7 * spin));
    const va = Matrix3.multiplyByVector(turn, new Cartesian3(120, 0, 10), new Cartesian3());
    const vb = new Cartesian3(30, 90, 50 + 30 * Math.sin(t));
    const vc = Cartesian3.multiplyByScalar(Cartesian3.normalize(Cartesian3.cross(va, vb, new Cartesian3()), new Cartesian3()), 90, new Cartesian3());
    // Projection of a onto b: b-hat times (a . b-hat).
    const bHat = Cartesian3.normalize(vb, new Cartesian3());
    const vp = Cartesian3.multiplyByScalar(bHat, Cartesian3.dot(va, bHat), new Cartesian3());
    a.positions = [world(Cartesian3.ZERO), world(va)];
    b.positions = [world(Cartesian3.ZERO), world(vb)];
    cross.positions = [world(Cartesian3.ZERO), world(vc)];
    proj.positions = [world(Cartesian3.ZERO), world(vp)];
    const angle = Cartesian3.angleBetween(va, vb);
    hud.text(`a (orange)  |a| ${Cartesian3.magnitude(va).toFixed(0)}\nb (cyan)\na x b (green) unit\nproj a on b (magenta)\nangle ${((angle * 180) / Math.PI).toFixed(0)} deg`);
  });
  drift(stage, widget, 0.1);

  if (stage.bar) slider(stage.bar, 'Spin of a', [-3, 3, 0.25], spin, (v) => (spin = v));
  return () => stage.dispose();
};

export default mount;
