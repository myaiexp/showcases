// Alpine valley: a hillshaded 3D map from an elevation layer and an aerial colour layer
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, VALLEY } from '../../shared/terrain.ts';
import { paintValley } from '../../shared/imagery.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));

  // A map is a tiled surface over an extent; lighting shades its slopes from the elevation layer.
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeAzimuth: 300, hillshadeZenith: 35, zFactor: 1.4 },
  });
  instance.add(map);

  // The elevation layer lifts the surface into terrain...
  map.addLayer(
    new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }),
  );
  // ...and the colour layer drapes a picture over it.
  map.addLayer(
    new ColorLayer({
      name: 'aerial',
      source: new StaticImageSource({ source: paintValley(ctx.preview ? 512 : 1024), extent: VALLEY }),
    }),
  );

  stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0.5 });
  stage.say('One Map, two layers: elevation shapes the ground, colour paints it, hillshade lights it');
  return stage.dispose;
};

export default mount;
