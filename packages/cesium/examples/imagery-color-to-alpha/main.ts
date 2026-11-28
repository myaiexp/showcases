// ImageryLayer.colorToAlpha makes one colour in a painted overlay transparent
import { Cartesian3, CesiumWidget, Color, ImageryLayer, Rectangle, SingleTileImageryProvider } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { paintUrl } from '../../shared/a-paint.ts';
import { slider, toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  // A flat magenta picture with orange rings and a white cross, painted in code.
  const url = paintUrl(512, 256, (g, w, h) => {
    g.fillStyle = '#ff00ff';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff8a00';
    g.lineWidth = 10;
    for (let r = 30; r < 130; r += 28) {
      g.beginPath();
      g.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.fillRect(w / 2 - 70, h / 2 - 4, 140, 8);
    g.fillRect(w / 2 - 4, h / 2 - 70, 8, 140);
  });
  const overlay = ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(url, { rectangle: Rectangle.fromDegrees(-80, -30, 80, 60) }));
  widget.imageryLayers.add(overlay);
  overlay.colorToAlpha = Color.fromCssColorString('#ff00ff');
  overlay.colorToAlphaThreshold = 0.1;
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 15, stage.preview ? 16e6 : 12e6) });

  const set = (on: boolean): void => {
    overlay.colorToAlpha = on ? Color.fromCssColorString('#ff00ff') : (undefined as unknown as Color); // typed Color, default undefined
  };
  if (stage.preview) stage.every(2000, (i) => set(i % 2 === 1));
  if (stage.bar) {
    toggle(stage.bar, 'colorToAlpha = magenta', true, set);
    slider(stage.bar, 'Threshold', [0, 1, 0.01], 0.1, (v) => (overlay.colorToAlphaThreshold = v));
  }
  return () => stage.dispose();
};

export default mount;
