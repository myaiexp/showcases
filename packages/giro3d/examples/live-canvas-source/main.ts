// Live canvas: a StaticImageSource over a texture you keep painting, refreshed with source.update()
import { CanvasTexture } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import VectorSource from '@giro3d/giro3d/sources/VectorSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A radar sweep is painted on a 256 pixel canvas ten times a second' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  const texture = stage.own(new CanvasTexture(canvas));
  const source = new StaticImageSource({ source: texture, extent: VALLEY });
  map.addLayer(new ColorLayer({ name: 'radar', source }));

  let angle = 0;
  stage.every(100, () => {
    angle += 0.18;
    // Fade the previous frame, then draw the sweep line.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#7dffb2';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + 180 * Math.cos(angle), 128 + 180 * Math.sin(angle));
    g.stroke();
    texture.needsUpdate = true;
    // Tell the layer the picture changed so it repaints.
    source.update();
    stage.say('texture.needsUpdate = true; source.update()');
  });

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
