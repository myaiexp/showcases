// Topographic atlas: hypsometric tints, contour lines, hillshade and a graticule on one map sheet
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { RAMPS, VALLEY, aerial, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the layers of the sheet on and off: tints, hillshade, contours, graticule, aerial photo' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#efe8d6' }));

  const map = new Map({
    extent: VALLEY,
    backgroundColor: '#efe8d6',
    lighting: { enabled: true, hillshadeAzimuth: 315, hillshadeZenith: 38, hillshadeIntensity: 0.7, elevationLayersOnly: false, zFactor: 1.6 },
    contourLines: { enabled: true, interval: 200, secondaryInterval: 40, color: '#5a3a1e', thickness: 1.2, opacity: 0.85 },
    graticule: { enabled: true, xStep: 2000, yStep: 2000, thickness: 26, color: '#2a4a7a', opacity: 0.55 },
  });
  instance.add(map);

  // Hypsometric tints: elevation layer + colour map.
  const tints = stage.own(new ColorMap({ colors: ramp(RAMPS.hypsometric), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation }));
  map.addLayer(new ElevationLayer({ name: 'tints', source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap: tints }));
  // An aerial photo that can replace the tints.
  const photo = new ColorLayer({ name: 'photo', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) });
  map.addLayer(photo);
  photo.visible = false;

  const refresh = (): void => instance.notifyChange(map);
  const flags = { tints: true, hillshade: true, contours: true, graticule: true, photo: false };
  const apply = (): void => {
    tints.active = flags.tints;
    map.lighting = { ...map.lighting, enabled: flags.hillshade };
    map.contourLines = { ...map.contourLines, enabled: flags.contours };
    map.graticule = { ...map.graticule, enabled: flags.graticule };
    photo.visible = flags.photo;
    refresh();
    stage.say(Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join(' + ') || 'bare map');
  };
  for (const key of Object.keys(flags) as (keyof typeof flags)[]) {
    stage.toggle(key, { checked: flags[key], onChange: (on) => { flags[key] = on; apply(); } });
  }
  apply();
  if (ctx.preview) {
    // The card builds the sheet up layer by layer, then starts over.
    const steps: (keyof typeof flags)[] = ['tints', 'hillshade', 'contours', 'graticule'];
    stage.every(1100, (i) => {
      const n = i % (steps.length + 1);
      for (const k of steps) flags[k] = steps.indexOf(k) < n;
      apply();
    });
  }

  stage.orbit(instance, { position: [-1500, -8500, 10500], target: [0, -200, 400], spin: 0.35 });
  return stage.dispose;
};

export default mount;
