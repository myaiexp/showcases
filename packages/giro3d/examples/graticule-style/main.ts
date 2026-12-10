// Graticule style: separate x and y spacing, offset, thickness, colour and opacity
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'xOffset slides the vertical lines, yStep spaces the horizontal ones' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeZenith: 45 },
    graticule: { enabled: true, xStep: 1500, yStep: 750, thickness: 30, color: '#ff4d7a', opacity: 1, xOffset: 0, yOffset: 0 },
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (patch: Partial<typeof map.graticule>): void => {
    map.graticule = { ...map.graticule, ...patch };
    instance.notifyChange(map);
    const g = map.graticule;
    stage.say(`graticule: xStep ${g.xStep}, yStep ${g.yStep}, xOffset ${Math.round(g.xOffset)}, thickness ${g.thickness}`);
  };
  stage.color('Colour', { value: '#ff4d7a', onInput: (color) => set({ color }) });
  stage.slider('Thickness', { min: 5, max: 100, step: 5, value: 30, onInput: (thickness) => set({ thickness }) });
  stage.slider('xOffset', { min: 0, max: 1500, step: 50, value: 0, onInput: (xOffset) => set({ xOffset }) });
  stage.slider('yStep', { min: 250, max: 2000, step: 250, value: 750, onInput: (yStep) => set({ yStep }) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set({ xOffset: ((t * 200) % 1500) }));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
