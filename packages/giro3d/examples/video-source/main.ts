// Video source: a video laid on the map, here a canvas animation captured into a <video> element
import VideoSource from '@giro3d/giro3d/sources/VideoSource.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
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
  const stage = createStage(el, ctx, { hint: 'The video never touches the network: it is a canvas stream played in a hidden <video>' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Make a "film": bouncing balls on a canvas, captured as a 20 fps media stream.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  const stream = canvas.captureStream(20);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  video.play().catch(() => {});

  const area = new Extent(CRS, -3500, 3500, -3500, 3500);
  map.addLayer(new ColorLayer({ name: 'video', opacity: 0.9, source: new VideoSource({ source: video, extent: area }) }));

  stage.every(50, (i) => {
    g.fillStyle = '#0d1b2a';
    g.fillRect(0, 0, 256, 256);
    for (let b = 0; b < 4; b++) {
      g.fillStyle = ['#ff3d81', '#ffd23a', '#3dd6a0', '#7ad0ff'][b]!;
      g.beginPath();
      g.arc(128 + 90 * Math.sin(i * 0.07 * (b + 1)), 128 + 90 * Math.cos(i * 0.05 * (b + 2)), 26, 0, Math.PI * 2);
      g.fill();
    }
    stage.say('VideoSource({ source: HTMLVideoElement, extent })');
  });
  stage.onDispose(() => {
    video.pause();
    video.srcObject = null;
    for (const t of stream.getTracks()) t.stop();
  });

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
