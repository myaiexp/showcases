// JulianDate arithmetic: four cities' local times from one clock
import { CallbackProperty, Cartesian3, CesiumWidget, Color, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { readout } from '../../shared/controls.ts';

const cities = [
  { name: 'Los Angeles', lon: -118.2, lat: 34, utc: -7 },
  { name: 'London', lon: -0.1, lat: 51.5, utc: 1 },
  { name: 'Nairobi', lon: 36.8, lat: -1.3, utc: 3 },
  { name: 'Tokyo', lon: 139.7, lat: 35.7, utc: 9 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const clock = widget.clock;
  clock.currentTime = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  clock.multiplier = 1800;
  widget.scene.globe.enableLighting = true;
  const pad = (n: number): string => String(Math.floor(n)).padStart(2, '0');
  for (const c of cities) {
    widget.entities.add({
      position: Cartesian3.fromDegrees(c.lon, c.lat),
      point: { pixelSize: 8, color: Color.WHITE },
      label: {
        font: 'bold 15px monospace',
        showBackground: true,
        // addHours shifts the clock's JulianDate; toGregorianDate splits it into calendar fields.
        text: new CallbackProperty((time) => {
          const local = JulianDate.addHours(time ?? clock.currentTime, c.utc, new JulianDate());
          const g = JulianDate.toGregorianDate(local);
          return `${c.name}\n${pad(g.hour)}:${pad(g.minute)}`;
        }, false),
      },
    });
  }
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 25, stage.preview ? 3.2e7 : 2.4e7) });
  if (stage.bar) {
    const out = readout(stage.box);
    stage.every(200, () => {
      const t = clock.currentTime;
      out.textContent = `ISO 8601: ${JulianDate.toIso8601(t, 0)}\nJulian day: ${t.dayNumber} + ${(t.secondsOfDay / 86400).toFixed(4)}\nTAI - UTC: ${JulianDate.computeTaiMinusUtc(t)} s`;
    });
  }
  return () => stage.dispose();
};

export default mount;
