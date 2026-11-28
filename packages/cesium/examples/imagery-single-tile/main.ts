// SingleTileImageryProvider: one painted image over a globe rectangle
import { Cartesian3, CesiumWidget, ImageryLayer, Rectangle, SingleTileImageryProvider } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { paintUrl } from '../../shared/a-paint.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  // The picture is a data: URL made from a canvas: a heat-map of overlapping blobs.
  const url = paintUrl(512, 512, (g, w, h) => {
    g.fillStyle = '#0b1530';
    g.fillRect(0, 0, w, h);
    const blobs = [[160, 180, 150, '#ff3b30'], [330, 260, 170, '#ffd60a'], [250, 380, 120, '#30d158'], [380, 120, 90, '#0a84ff']] as const;
    for (const [x, y, r, c] of blobs) {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, c);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }
  });
  // fromUrl is async; the layer exists at once and fills in when the image is ready.
  const layer = ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(url, { rectangle: Rectangle.fromDegrees(-30, 20, 50, 70) }), { alpha: 0.8 });
  widget.imageryLayers.add(layer);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 45, stage.preview ? 12e6 : 8e6) });
  stage.loop((_dt, t) => {
    if (stage.preview) layer.alpha = 0.65 + 0.35 * Math.sin(t * 1.2);
  });
  if (stage.bar) slider(stage.bar, 'alpha', [0, 1, 0.05], 0.8, (v) => (layer.alpha = v));
  return () => stage.dispose();
};

export default mount;
