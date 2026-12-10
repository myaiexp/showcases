// Sky dome: a SkyDome entity paints a physical sky over a flat map; move the sun and the sky follows
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import SkyDome from '@giro3d/giro3d/entities/SkyDome.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#000000' }));
  addValleyMap(instance, ctx.preview);

  const sky = new SkyDome();
  instance.add(sky);
  const sun = (elevationDeg: number): void => {
    const a = (elevationDeg * Math.PI) / 180;
    sky.setSunPosition(new Vector3(Math.cos(a) * 0.6, -Math.cos(a) * 0.8, Math.sin(a)).multiplyScalar(1e6));
    instance.notifyChange(sky);
  };
  sun(25);

  stage.orbit(instance, { position: [-1500, -7800, 1700], target: [0, 1200, 900], spin: 0 });
  stage.slider('Sun elevation (°)', { min: -5, max: 85, step: 1, value: 25, onInput: sun });
  stage.slider('Turbidity', { min: 1, max: 20, step: 0.5, value: sky.turbidity, onInput: (v) => { sky.turbidity = v; } });
  stage.slider('Rayleigh', { min: 0, max: 4, step: 0.1, value: sky.rayleighCoefficient, onInput: (v) => { sky.rayleighCoefficient = v; } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => sun(8 + 50 * (0.5 + 0.5 * Math.sin(t * 0.5))));
  stage.say('SkyDome.setSunPosition, turbidity and rayleighCoefficient');
  return stage.dispose;
};

export default mount;
