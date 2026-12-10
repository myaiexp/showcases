// Tile lab: watch the map split into finer tiles as the camera dives in, with live counts per level
import { Color } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import DebugSource from '@giro3d/giro3d/sources/DebugSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY } from '../../shared/a-valley.ts';
import { Vector3 } from 'three';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag and zoom yourself, or let Autopilot dive in and out; the counts below are read from Map.traverseTiles' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#0b1622' }));
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeZenith: 50, hillshadeIntensity: 0.5 },
    showOutline: true,
    outlineColor: '#ffffff',
    subdivisionThreshold: 1.5,
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  // Each tile's picture is coloured by its size, so every level of detail has its own colour.
  map.addLayer(
    new ColorLayer({
      source: new DebugSource({
        extent: VALLEY,
        opacity: 0.5,
        color: ({ extent }) => new Color().setHSL((Math.log2(12000 / extent.dimensions().x) * 0.17) % 1, 0.75, 0.5),
      }),
    }),
  );

  const ctl = stage.orbit(instance, { position: [-1500, -7000, 6500], target: [0, 0, 500], spin: 0 });
  const target = new Vector3(0, 0, 500);
  let auto = ctx.preview;
  stage.toggle('Autopilot', { checked: false, onChange: (on) => { auto = on; } });
  stage.slider('subdivisionThreshold', { min: 0.5, max: 5, step: 0.1, value: 1.5, onInput: (v) => { map.subdivisionThreshold = v; instance.notifyChange(map); } });
  stage.toggle('Wireframe', { checked: false, onChange: (on) => { map.wireframe = on; instance.notifyChange(map); } });

  // The camera dives toward a point and rises again, circling slowly.
  stage.tick(instance, (_dt, t) => {
    if (!auto) return;
    const dive = 0.5 - 0.5 * Math.cos(t * 0.35);
    const dist = 11000 - 9000 * dive;
    const a = t * 0.12 - 2;
    ctl.object.position.set(target.x + Math.cos(a) * dist * 0.55, target.y + Math.sin(a) * dist * 0.55, target.z + dist * 0.7);
    ctl.target.copy(target);
    ctl.update();
  });

  stage.every(300, () => {
    const levels: number[] = [];
    map.traverseTiles((tile) => {
      if (tile.visible) levels[tile.lod] = (levels[tile.lod] ?? 0) + 1;
    });
    const total = levels.reduce((a, b) => a + b, 0);
    stage.say(`visible tiles ${total}: ` + levels.map((n, lod) => `lod ${lod}: ${n ?? 0}`).join('  '));
  });
  return stage.dispose;
};

export default mount;
