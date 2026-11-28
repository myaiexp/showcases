// Sun shadows from towers as the clock moves the sun
import { Cartesian3, CesiumWidget, ClockRange, Color, JulianDate, Matrix4, ShadowMode, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // `shadows: true` turns on the scene's shadow map.
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true, shadows: true }));
  const { scene } = widget;
  scene.globe.baseColor = Color.fromCssColorString('#6b7a5a');
  scene.globe.enableLighting = true;
  scene.shadowMap.softShadows = true;
  scene.shadowMap.darkness = 0.45;

  const start = JulianDate.fromIso8601('2026-06-21T05:00:00Z');
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.stopTime = JulianDate.addHours(start, 14, new JulianDate());
  clock.currentTime = start.clone();
  clock.clockRange = ClockRange.LOOP_STOP;
  clock.multiplier = 1200;
  lookAt(widget, { lon: 0, lat: 45, height: 0, range: 420, pitch: -40, heading: 0 });

  const heights = [30, 60, 90, 45, 70];
  const models = await Promise.all(
    heights.map((h, i) =>
      addModel(stage, scene, {
        url: tower(h),
        // CAST_ONLY, RECEIVE_ONLY, ENABLED or DISABLED per model.
        shadows: ShadowMode.ENABLED,
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees((i - 2) * 0.0005, 45 + ((i * 2) % 3) * 0.0003 - 0.0003, 0), undefined, new Matrix4()),
      }),
    ),
  );
  if (models.some((m) => !m)) return () => stage.dispose();
  drift(stage, widget, 0.03);

  if (stage.bar) {
    toggle(stage.bar, 'Shadows', true, (v) => (scene.shadowMap.enabled = v));
    toggle(stage.bar, 'softShadows', true, (v) => (scene.shadowMap.softShadows = v));
    slider(stage.bar, 'darkness', [0, 1, 0.05], 0.45, (v) => (scene.shadowMap.darkness = v));
    slider(stage.bar, 'Hours per second', [0, 8, 0.25], 1200 / 3600, (v) => (clock.multiplier = v * 3600));
  }
  return () => stage.dispose();
};

export default mount;
