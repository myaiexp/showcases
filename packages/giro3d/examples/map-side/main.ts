// Map side: FrontSide, BackSide or DoubleSide, which faces of the surface are drawn
import { BackSide, DoubleSide, FrontSide, type Side } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, aerial, at } from '../../shared/a-valley.ts';

const SIDES: { value: Side; label: string }[] = [
  { value: FrontSide, label: 'FrontSide' },
  { value: BackSide, label: 'BackSide' },
  { value: DoubleSide, label: 'DoubleSide' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Orbit below the ground: only BackSide and DoubleSide show the underside' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 }, side: DoubleSide });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (side: Side, label: string): void => {
    map.side = side;
    instance.notifyChange(map);
    stage.say(`side = ${label}`);
  };
  set(DoubleSide, 'DoubleSide');
  stage.select('Side', { options: SIDES, value: DoubleSide, onChange: (s) => set(s, SIDES.find((x) => x.value === s)!.label) });
  if (ctx.preview) stage.every(2200, (i) => set(at(SIDES, i).value, at(SIDES, i).label));

  // The camera sits below the ground, looking up at the underside.
  stage.orbit(instance, { position: [-2500, -9000, -3500], target: [0, 0, 600], spin: 0.4, aboveGround: false });
  return stage.dispose;
};

export default mount;
