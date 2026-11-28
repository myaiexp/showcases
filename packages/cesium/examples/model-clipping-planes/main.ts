// A ClippingPlaneCollection slicing a tower, with a glowing cut edge
import { Cartesian3, CesiumWidget, ClippingPlane, ClippingPlaneCollection, Color, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 40, range: 190, pitch: -20, heading: 40 });

  // A plane is a unit normal and a distance from the model origin; what lies on the negative side of it is clipped: with a downward normal, everything above `distance` metres.
  const plane = new ClippingPlane(new Cartesian3(0, 0, -1), 30);
  const clippingPlanes = new ClippingPlaneCollection({ planes: [plane], edgeColor: Color.CYAN, edgeWidth: 2 });
  const model = await addModel(stage, widget.scene, {
    url: tower(80),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 0), undefined, new Matrix4()),
    clippingPlanes,
  });
  if (!model) return () => stage.dispose();

  let auto = true;
  let level = 40;
  const set = (h: number): void => void (plane.distance = h);
  stage.loop((_dt, t) => {
    if (auto) set(45 + 40 * Math.sin(t * 0.8));
  });
  drift(stage, widget, 0.2);

  if (stage.bar) {
    toggle(stage.bar, 'Sweep', true, (v) => (auto = v));
    slider(stage.bar, 'Plane height (m)', [0, 90, 1], level, (v) => ((level = v), set(v)));
    toggle(stage.bar, 'Enabled', true, (v) => (clippingPlanes.enabled = v));
    slider(stage.bar, 'edgeWidth', [0, 6, 1], 2, (v) => (clippingPlanes.edgeWidth = v));
  }
  return () => stage.dispose();
};

export default mount;
