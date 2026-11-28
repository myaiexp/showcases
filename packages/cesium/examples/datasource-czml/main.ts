// CzmlDataSource.load of an inline CZML array: a document clock, a moving
import { Cartesian3, CesiumWidget, ConstantProperty, CzmlDataSource } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const start = '2026-06-21T10:00:00Z';
const stop = '2026-06-21T10:02:00Z';
// CZML is JSON: the first packet is the document (id "document") with the clock; the rest are entities.
const czml = [
  { id: 'document', name: 'Inline CZML', version: '1.0', clock: { interval: `${start}/${stop}`, currentTime: start, multiplier: 1, range: 'LOOP_STOP', step: 'SYSTEM_CLOCK_MULTIPLIER' } },
  {
    id: 'flight',
    name: 'Flight 42',
    availability: `${start}/${stop}`,
    label: { text: 'Flight 42', font: '16px sans-serif', pixelOffset: { cartesian2: [0, -20] }, fillColor: { rgba: [255, 255, 255, 255] } },
    point: { pixelSize: 10, color: { rgba: [255, 140, 0, 255] } },
    path: { show: true, leadTime: 0, trailTime: 90, width: 4, material: { solidColor: { color: { rgba: [255, 140, 0, 255] } } } },
    position: {
      epoch: start,
      interpolationAlgorithm: 'LAGRANGE',
      interpolationDegree: 2,
      cartographicDegrees: [0, 6, 46, 9000, 40, 9, 47.5, 9500, 80, 12, 47, 9000, 120, 15, 49, 8500],
    },
  },
  { id: 'airport', name: 'Origin', position: { cartographicDegrees: [6, 46, 0] }, point: { pixelSize: 8, color: { rgba: [120, 220, 255, 255] } } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10.5, 40, stage.preview ? 2.4e6 : 1.8e6), orientation: { heading: 0, pitch: -1.0, roll: 0 } });
  void CzmlDataSource.load(czml).then((ds) => {
    if (stage.disposed) return;
    widget.dataSources.add(ds);
    // automaticallyTrackDataSourceClocks is a Viewer feature; on a CesiumWidget copy the clock settings by hand.
    widget.clock.startTime = ds.clock!.startTime.clone();
    widget.clock.stopTime = ds.clock!.stopTime.clone();
    widget.clock.currentTime = ds.clock!.currentTime.clone();
    widget.clock.clockRange = ds.clock!.clockRange;
    widget.clock.multiplier = stage.preview ? 4 : 2;
    if (stage.bar) toggle(stage.bar, 'Path', true, (v) => (ds.entities.getById('flight')!.path!.show = new ConstantProperty(v)));
  });
  return () => stage.dispose();
};

export default mount;
