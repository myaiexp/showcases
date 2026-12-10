// Contour line style: colour, thickness and opacity of the lines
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
  const stage = createStage(el, ctx, { hint: 'Colour, thickness and opacity apply to all contour lines' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.5 },
    contourLines: { enabled: true, interval: 150, secondaryInterval: 50, color: '#ffd23a', thickness: 1.5, opacity: 1 },
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (patch: Partial<typeof map.contourLines>): void => {
    map.contourLines = { ...map.contourLines, ...patch };
    instance.notifyChange(map);
    stage.say(`contourLines: thickness ${map.contourLines.thickness}, opacity ${map.contourLines.opacity.toFixed(2)}`);
  };
  stage.color('Colour', { value: '#ffd23a', onInput: (color) => set({ color }) });
  stage.slider('Thickness', { min: 0.5, max: 4, step: 0.1, value: 1.5, onInput: (thickness) => set({ thickness }) });
  stage.slider('Opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (opacity) => set({ opacity }) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set({ thickness: 2 + 1.5 * Math.sin(t), opacity: 0.8 + 0.2 * Math.sin(t * 0.5) }));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
