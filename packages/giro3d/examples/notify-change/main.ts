// notifyChange: Giro3D redraws only when told to, so a change made outside its setters needs a nudge
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, gradient } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn the switch off, move the slider, then press the button: nothing redraws until notifyChange' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));
  const wash = new ColorLayer({ opacity: 0, source: new StaticImageSource({ source: gradient('#ff3d81', '#ffd23a'), extent: VALLEY }) });
  map.addLayer(wash);

  let auto = true;
  const setOpacity = (v: number): void => {
    wash.opacity = v;
    if (auto) instance.notifyChange(map);
    stage.say(auto ? `opacity = ${v.toFixed(2)}; instance.notifyChange(map) called` : `opacity = ${v.toFixed(2)}; the screen still shows the old value`);
  };
  stage.toggle('Call notifyChange', { checked: true, onChange: (on) => { auto = on; } });
  stage.slider('Opacity', { min: 0, max: 1, step: 0.01, value: 0, onInput: setOpacity });
  stage.button('notifyChange()', () => { instance.notifyChange(map); stage.say('instance.notifyChange(map): redrawn'); });
  // Cards cannot be nudged by hand, so they always notify.
  if (ctx.preview) stage.every(100, (i) => setOpacity(0.5 + 0.5 * Math.sin(i * 0.08)));

  // No spin: with nothing else asking for frames, only notifyChange draws one.
  stage.orbit(instance, { ...VIEW.steep, spin: 0 });
  return stage.dispose;
};

export default mount;
