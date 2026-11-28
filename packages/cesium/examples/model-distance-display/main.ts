// distanceDisplayCondition as a level-of-detail switch
import { Cartesian3, CesiumWidget, DistanceDisplayCondition, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { airplane, sphere } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);

  const where = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 40), undefined, new Matrix4());
  let switchAt = 400;
  const [near, far] = await Promise.all([
    // Shown only while the camera is closer than 400 m...
    addModel(stage, widget.scene, { url: airplane(), modelMatrix: where, distanceDisplayCondition: new DistanceDisplayCondition(0, switchAt) }),
    // ...and this stand-in takes over beyond it.
    addModel(stage, widget.scene, { url: sphere(), modelMatrix: where, scale: 3, minimumPixelSize: 30, distanceDisplayCondition: new DistanceDisplayCondition(switchAt, 5e4) }),
  ]);
  if (!near || !far) return () => stage.dispose();

  const apply = (): void => {
    near.distanceDisplayCondition = new DistanceDisplayCondition(0, switchAt);
    far.distanceDisplayCondition = new DistanceDisplayCondition(switchAt, 5e4);
  };
  let auto = true;
  stage.loop((_dt, t) => {
    if (auto) lookAt(widget, { lon: 0, lat: 0, height: 40, range: 150 + 650 * (0.5 + 0.5 * Math.sin(t * 0.7)), pitch: -20, heading: t * 15 });
  });

  if (stage.bar) {
    toggle(stage.bar, 'Auto zoom', true, (v) => (auto = v));
    slider(stage.bar, 'Switch distance (m)', [100, 800, 25], switchAt, (v) => ((switchAt = v), apply()));
  }
  return () => stage.dispose();
};

export default mount;
