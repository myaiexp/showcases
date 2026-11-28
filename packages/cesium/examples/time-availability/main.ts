// Entity.availability: markers that exist only during their own TimeInterval
import { Cartesian3, CesiumWidget, ClockRange, Color, JulianDate, TimeInterval, TimeIntervalCollection } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  const at = (s: number): JulianDate => JulianDate.addSeconds(start, s, new JulianDate());
  Object.assign(widget.clock, { startTime: start.clone(), stopTime: at(12), currentTime: start.clone(), clockRange: ClockRange.LOOP_STOP, multiplier: 1 });
  // Outside its availability an entity is not drawn at all, and has no position to evaluate.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI;
    widget.entities.add({
      availability: new TimeIntervalCollection([new TimeInterval({ start: at(i * 1.2), stop: at(i * 1.2 + 4) })]),
      position: Cartesian3.fromDegrees(10 + 10 * Math.cos(a), 45 + 6 * Math.sin(a)),
      point: { pixelSize: 18, color: Color.fromHsl(i / 8, 0.85, 0.6), outlineColor: Color.WHITE, outlineWidth: 2 },
      label: { text: String(i + 1), font: 'bold 16px sans-serif', fillColor: Color.WHITE },
    });
  }
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 36, stage.preview ? 2.8e6 : 2.3e6), orientation: { heading: 0, pitch: -1.0, roll: 0 } });
  return () => stage.dispose();
};

export default mount;
