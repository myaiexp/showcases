// TimeIntervalCollectionProperty: colour and text per time interval
import { Cartesian3, CesiumWidget, ClockRange, Color, ColorMaterialProperty, JulianDate, TimeInterval, TimeIntervalCollectionProperty } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  const at = (s: number): JulianDate => JulianDate.addSeconds(start, s, new JulianDate());
  Object.assign(widget.clock, { startTime: start.clone(), stopTime: at(12), currentTime: start.clone(), clockRange: ClockRange.LOOP_STOP, multiplier: 1 });

  // Each interval carries a value; outside every interval the property is undefined. isStartIncluded is on by default.
  const phases = [['GO', Color.LIME], ['SLOW', Color.YELLOW], ['STOP', Color.RED]] as const;
  const colour = new TimeIntervalCollectionProperty();
  const word = new TimeIntervalCollectionProperty();
  phases.forEach(([name, c], i) => {
    const interval = { start: at(i * 4), stop: at(i * 4 + 4), isStopIncluded: i === 2 };
    colour.intervals.addInterval(new TimeInterval({ ...interval, data: c }));
    word.intervals.addInterval(new TimeInterval({ ...interval, data: name }));
  });
  widget.entities.add({
    position: Cartesian3.fromDegrees(10, 46, 0),
    ellipse: { semiMajorAxis: 500000, semiMinorAxis: 500000, material: new ColorMaterialProperty(colour), height: 0, outline: true },
    label: { text: word as never, font: 'bold 30px sans-serif', showBackground: true },
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 36, stage.preview ? 2.6e6 : 2.2e6), orientation: { heading: 0, pitch: -1.0, roll: 0 } });
  return () => stage.dispose();
};

export default mount;
