// PathGraphics leadTime and trailTime: how much of an orbit is drawn ahead of and behind the satellite
import { Cartesian3, CesiumWidget, ClockRange, Color, ConstantProperty, JulianDate, PolylineGlowMaterialProperty, SampledPositionProperty } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  const period = 120;
  Object.assign(widget.clock, { startTime: start.clone(), stopTime: JulianDate.addSeconds(start, period, new JulianDate()), currentTime: start.clone(), clockRange: ClockRange.LOOP_STOP, multiplier: 1 });
  // A tilted circular orbit sampled every 4 s (interpolated between samples).
  const position = new SampledPositionProperty();
  for (let s = 0; s <= period; s += 4) {
    const a = (s / period) * 2 * Math.PI;
    const r = 9.5e6;
    position.addSample(JulianDate.addSeconds(start, s, new JulianDate()), new Cartesian3(r * Math.cos(a), r * Math.sin(a) * Math.cos(0.9), r * Math.sin(a) * Math.sin(0.9)));
  }
  const sat = widget.entities.add({
    position,
    point: { pixelSize: 10, color: Color.WHITE },
    // The path draws trailTime seconds behind and leadTime ahead of the current time.
    path: { leadTime: 30, trailTime: 60, width: 6, resolution: 2, material: new PolylineGlowMaterialProperty({ glowPower: 0.25, color: Color.CYAN }) },
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 15, stage.preview ? 3.2e7 : 2.5e7) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.03));
  if (stage.bar) {
    slider(stage.bar, 'trailTime (s)', [0, 120, 5], 60, (v) => (sat.path!.trailTime = new ConstantProperty(v)));
    slider(stage.bar, 'leadTime (s)', [0, 120, 5], 30, (v) => (sat.path!.leadTime = new ConstantProperty(v)));
    slider(stage.bar, 'width', [1, 14, 1], 6, (v) => (sat.path!.width = new ConstantProperty(v)));
  }
  return () => stage.dispose();
};

export default mount;
