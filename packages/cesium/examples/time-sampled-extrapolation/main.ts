// ExtrapolationType: what a SampledPositionProperty does after its last sample
import { Cartesian2, Cartesian3, CesiumWidget, ClockRange, Color, ExtrapolationType, JulianDate, SampledPositionProperty } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  // The samples cover 20 s; the clock runs for 60 s, so the last 40 s are beyond the data.
  Object.assign(widget.clock, { startTime: start.clone(), stopTime: JulianDate.addSeconds(start, 60, new JulianDate()), currentTime: start.clone(), clockRange: ClockRange.LOOP_STOP, multiplier: 1 });
  const types = [
    ['NONE', ExtrapolationType.NONE, Color.RED, 44],
    ['HOLD', ExtrapolationType.HOLD, Color.CYAN, 48],
    ['EXTRAPOLATE', ExtrapolationType.EXTRAPOLATE, Color.LIME, 52],
  ] as const;
  for (const [name, type, color, lat] of types) {
    const position = new SampledPositionProperty();
    for (let s = 0; s <= 20; s += 10) position.addSample(JulianDate.addSeconds(start, s, new JulianDate()), Cartesian3.fromDegrees(s * 0.4, lat, 100000));
    // forwardExtrapolationType applies after the last sample; the Duration limits how far (0 = no limit).
    position.forwardExtrapolationType = type;
    position.forwardExtrapolationDuration = 0;
    widget.entities.add({
      position,
      point: { pixelSize: 12, color },
      label: { text: name, font: '14px sans-serif', pixelOffset: new Cartesian2(0, -18) },
      path: { leadTime: 0, trailTime: 60, width: 3, material: color },
    });
  }
  widget.camera.setView({ destination: Cartesian3.fromDegrees(14, 40, stage.preview ? 2.6e6 : 2.1e6), orientation: { heading: 0, pitch: -1.1, roll: 0 } });
  return () => stage.dispose();
};

export default mount;
