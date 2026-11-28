// Camera.flyTo with a final orientation, a duration
import { Cartesian3, CesiumWidget, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, readout } from '../../shared/controls.ts';

const stops = [
  { name: 'Alps', lon: 10, lat: 46.5, h: 6e5, heading: 30, pitch: -35 },
  { name: 'Andes', lon: -70, lat: -33, h: 9e5, heading: 90, pitch: -30 },
  { name: 'Himalaya', lon: 86.9, lat: 28, h: 7e5, heading: 180, pitch: -25 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const out = stage.bar ? readout(stage.box) : null;
  const log = (s: string): void => {
    if (out) out.textContent = s;
  };
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 20, 18e6) });

  const fly = (i: number): void => {
    const s = stops[i % stops.length]!;
    log(`flying to ${s.name}…`);
    widget.camera.flyTo({
      destination: Cartesian3.fromDegrees(s.lon, s.lat, s.h),
      orientation: { heading: CesiumMath.toRadians(s.heading), pitch: CesiumMath.toRadians(s.pitch), roll: 0 },
      duration: 3,
      // complete runs when the flight finishes; cancel runs if another move interrupts it.
      complete: () => log(`arrived at ${s.name}`),
      cancel: () => log(`flight to ${s.name} cancelled`),
    });
  };
  fly(0);
  stage.every(4500, fly);
  if (stage.bar) stops.forEach((s, i) => button(stage.bar!, s.name, () => fly(i)));
  return () => stage.dispose();
};

export default mount;
