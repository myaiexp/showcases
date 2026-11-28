// ImageryLayerCollection raise, lower and lowerToBottom reorder overlapping
import { Cartesian3, CesiumWidget, ImageryLayer, Rectangle, SingleTileImageryProvider } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { paintUrl } from '../../shared/a-paint.ts';
import { button } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const layers = widget.imageryLayers;
  // Three overlapping rectangles, each its own layer with one painted colour and a label.
  const defs = [
    { name: 'A', color: '#e63946', rect: Rectangle.fromDegrees(-40, 10, 20, 60) },
    { name: 'B', color: '#2a9d8f', rect: Rectangle.fromDegrees(-10, 20, 50, 70) },
    { name: 'C', color: '#e9c46a', rect: Rectangle.fromDegrees(-25, 0, 35, 45) },
  ];
  const made = defs.map((d) => {
    const url = paintUrl(128, 128, (g, w, h) => {
      g.fillStyle = d.color;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#000a';
      g.font = 'bold 72px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(d.name, w / 2, h / 2);
    });
    const layer = ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(url, { rectangle: d.rect }), { alpha: 0.85 });
    layers.add(layer);
    return layer;
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(5, 35, stage.preview ? 9e6 : 6.5e6) });

  // raiseToTop moves a layer above all others; the card walks through A, B, C.
  if (stage.preview) stage.every(1600, (i) => layers.raiseToTop(made[i % 3]!));
  if (stage.bar) {
    const bar = stage.bar;
    made.forEach((l, i) => {
      const n = defs[i]!.name;
      button(bar, `Raise ${n}`, () => layers.raise(l));
      button(bar, `Lower ${n}`, () => layers.lower(l));
      button(bar, `${n} to top`, () => layers.raiseToTop(l));
    });
    button(bar, 'C to bottom', () => layers.lowerToBottom(made[2]!));
  }
  return () => stage.dispose();
};

export default mount;
