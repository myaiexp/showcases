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
  const stage = createStage(el, ctx, { hint: 'A radar sweep is painted on a 256 pixel canvas every two seconds' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  // A dark translucent screen, so the picture is not fully transparent, with a ring on it.
  g.fillStyle = 'rgba(4, 22, 16, 0.45)';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#7dffb2';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(128, 128, 100, 0, Math.PI * 2);
  g.stroke();
  const texture = stage.own(new CanvasTexture(canvas));
  const source = new StaticImageSource({ source: texture, extent: VALLEY });
  map.addLayer(new ColorLayer({ name: 'radar', source, resolutionFactor: 1 / 4 }));

  let angle = 0;
  stage.every(2000, () => {
    angle += 0.9;
    // Darken the previous frame so old sweeps fade, then draw the sweep line.
    g.fillStyle = 'rgba(4, 22, 16, 0.25)';
    g.fillRect(0, 0, 256, 256);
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
