// City block in the sun: extruded, styled buildings cast shadows over a map as a three.js sun crosses the sky
import { AmbientLight, Color, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import { MapLightingMode } from '@giro3d/giro3d/entities/MapLightingOptions.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, makeBuildings, makeRoute, makeStreets, paintTown } from '../../shared/b-city.ts';

const KINDS: Record<string, string> = { house: '#e9b872', office: '#8fb8de', tower: '#d46a8c', park: '#5fa35a' };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit; move the sun with the slider' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#bcd3e8' }));
  instance.renderer.shadowMap.enabled = true;

  // A flat map that receives shadows from a three.js light.
  const map = new Map({ extent: TOWN, lighting: { enabled: true, mode: MapLightingMode.LightBased }, receiveShadow: true, backgroundColor: '#8aa270' });
  instance.add(map);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: paintTown(ctx.preview ? 512 : 1024), extent: TOWN }) }));

  const buildings = new FeatureCollection({
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => (f.get('kind') === 'park' ? 0.5 : Math.max(1, f.get('height') as number)),
    style: (f) => ({ fill: { color: KINDS[f.get('kind') as string] ?? '#cccccc', shading: true }, stroke: { color: new Color('#2a2f36'), lineWidth: 1 } }),
  });
  buildings.castShadow = true;
  buildings.receiveShadow = true;
  instance.add(buildings);
  instance.add(
    new FeatureCollection({
      source: new VectorSource({ features: [...makeStreets().filter((s) => s.get('main') === true), makeRoute()] }),
      extent: TOWN,
      minLevel: 0,
      maxLevel: 0,
      elevation: 1.5,
      style: (f) => ({ stroke: { color: f.get('name') === 'Line 7' ? '#ff4d6d' : '#ffd23f', lineWidth: 8, lineWidthUnits: 'world' } }),
    }),
  );

  const sun = new DirectionalLight('#fff1d6', 3.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(ctx.preview ? 1024 : 2048, ctx.preview ? 1024 : 2048);
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -700;
  cam.right = cam.top = 700;
  cam.near = 100;
  cam.far = 3000;
  instance.add(sun);
  instance.add(sun.target);
  instance.add(new AmbientLight('#aec4de', 1.5));

  const place = (hour: number): void => {
    const a = ((hour - 6) / 12) * Math.PI; // sunrise in the east at 6, sunset at 18
    sun.position.set(Math.cos(a) * 1400, -500, Math.sin(a) * 1100 + 150);
    sun.updateMatrixWorld();
    instance.notifyChange(sun);
    stage.say(`Sun at ${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}: Map lighting + castShadow on the extruded buildings`);
  };
  place(9);
  stage.orbit(instance, TOWN_VIEW);
  stage.slider('Hour', { min: 7, max: 17, step: 0.25, value: 9, format: (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`, onInput: place });
  if (ctx.preview) stage.tick(instance, (_dt, t) => place(8 + 8 * (0.5 + 0.5 * Math.sin(t * 0.4))));
  return stage.dispose;
};

export default mount;
