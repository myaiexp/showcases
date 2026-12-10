// Aspect colour map: ground coloured by the compass direction it faces
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { COMPASS_RAMP, VALLEY, VIEW } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each colour is a compass direction: the ramp ends on the colour it starts with' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.55 } });
  instance.add(map);

  // The colour map belongs to the elevation layer, which paints the terrain with it.
  const colorMap = new ColorMap({ colors: COMPASS_RAMP, min: 0, max: 360, mode: ColorMapMode.Aspect });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  stage.say('ColorMapMode.Aspect: 0° (north) to 360°, the ramp wraps round');
  stage.toggle('Hillshade', { checked: true, onChange: (on) => { map.lighting = { ...map.lighting, enabled: on }; instance.notifyChange(map); } });

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
